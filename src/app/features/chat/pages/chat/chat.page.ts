import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController, ModalController } from '@ionic/angular';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { AIService, ChatMessage as AIChatMessage } from '../../../../core/services/ai.service';
import { DocumentService } from '../../../documents/services/document.service';
import { FileService } from '../../../../core/services/file.service';
import { ChatHistoryService } from '../../services/chat-history.service';
import { ChatHistoryModalComponent } from '../../components/chat-history-modal/chat-history-modal.component';
import { Document, ChatMessage, ChatSession } from '../../../../core/models';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: false
})
export class ChatPage implements OnInit, OnDestroy {
  @ViewChild('messagesList') messagesList!: ElementRef;

  messages: ChatMessage[] = [];
  messageText = '';
  isLoading = false;
  selectedDocuments: Document[] = [];
  currentSession: ChatSession | null = null;
  allSessions: ChatSession[] = []; // To store all sessions for history modal

  private messagesSub?: Subscription;
  private sessionSub?: Subscription;
  private allSessionsSub?: Subscription;

  suggestedQuestions = [
    'What are the key terms?',
    'Summarize this document',
    "What's the expiry date?",
    'Explain the coverage'
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private aiService: AIService,
    private documentService: DocumentService,
    private fileService: FileService,
    private chatHistoryService: ChatHistoryService,
    private alertController: AlertController,
    private modalController: ModalController,
    private sanitizer: DomSanitizer
  ) { }

  async ngOnInit() {
    this.sessionSub = this.chatHistoryService.currentSession$.subscribe(session => {
      this.currentSession = session;
      if (session) {
        this.loadSelectedDocuments(session.contextDocumentIds);
      }
    });

    this.messagesSub = this.chatHistoryService.messages$.subscribe(messages => {
      this.messages = messages;
      this.scrollToBottom();
    });

    // Handle context passed via query params or route
    this.route.queryParams.subscribe(async params => {
      const docId = params['documentId'];
      const sessionId = params['sessionId'];

      if (sessionId) {
        await this.chatHistoryService.loadSession(sessionId);
      } else if (docId) {
        const doc = await this.documentService.getDocumentById(docId);
        if (doc) {
          // Check if we should create a new session or look for a recent one with this doc
          await this.createNewChat([doc]);
        }
      } else {
        // Just load most recent session if nothing specified
        const sessions = await this.chatHistoryService.getSessions();
        if (sessions.length > 0) {
          await this.chatHistoryService.loadSession(sessions[0].id);
        } else {
          // No history at all, show initial welcome
          this.messages = []; // Clear for fresh feel
        }
      }
    });
  }

  ngOnDestroy() {
    this.messagesSub?.unsubscribe();
    this.sessionSub?.unsubscribe();
  }

  async createNewChat(initialDocs: Document[] = []) {
    const title = initialDocs.length > 0
      ? `Chat about ${initialDocs[0].title}`
      : 'New Chat';

    this.selectedDocuments = initialDocs;
    const session = await this.chatHistoryService.createSession(title, initialDocs.map(d => d.id));

    // Add initial AI message to the new session
    const initialText = "Hello! I'm your AI assistant. I can help you understand and analyze your documents. Ask me anything about them!";
    await this.chatHistoryService.addMessage(session.id, 'assistant', initialText);
  }

  private async loadSelectedDocuments(docIds: string[]) {
    this.selectedDocuments = [];
    for (const id of docIds) {
      const doc = await this.documentService.getDocumentById(id);
      if (doc) this.selectedDocuments.push(doc);
    }
  }

  public parseMarkdown(text: string): SafeHtml {
    const rawHtml = marked.parse(text) as string;
    const sanitizedHtml = DOMPurify.sanitize(rawHtml);
    return this.sanitizer.bypassSecurityTrustHtml(sanitizedHtml);
  }

  async sendMessage() {
    if (!this.messageText.trim()) return;

    // Ensure we have a session
    if (!this.currentSession) {
      await this.createNewChat(this.selectedDocuments);
    }

    const sessionId = this.currentSession!.id;
    const userMessage = this.messageText;

    // Add user message to history
    await this.chatHistoryService.addMessage(
      sessionId,
      'user',
      userMessage,
      this.selectedDocuments.map(d => d.id)
    );

    this.messageText = '';
    this.isLoading = true;

    try {
      const provider = await this.aiService.getActiveProvider();
      let contextPrefix = '';
      let attachments: { data: string; mimeType: string }[] = [];

      if (this.selectedDocuments.length > 0) {
        if (provider === 'Gemini') {
          for (const doc of this.selectedDocuments) {
            try {
              const blob = await this.fileService.getFile(doc.filePath);
              const base64 = await this.blobToBase64(blob);
              attachments.push({ data: base64, mimeType: 'application/pdf' });
            } catch (err) {
              console.warn(`Failed to load binary for ${doc.title}:`, err);
            }
          }
        } else {
          contextPrefix = 'Context from attached documents:\n';
          for (const doc of this.selectedDocuments) {
            try {
              const text = await this.documentService.getDocumentText(doc.id);
              contextPrefix += `--- DOCUMENT: ${doc.title} ---\n${text.substring(0, 4000)}\n\n`;
            } catch (err) {
              console.warn(`Failed to get text for ${doc.title}:`, err);
            }
          }
          contextPrefix += 'Please answer the following question based on this context:\n';
        }
      }

      // Prepare history for AI
      const aiHistory: AIChatMessage[] = this.messages.map((m, index) => {
        const isLatestUser = m.role === 'user' && index === this.messages.length - 1;
        return {
          role: m.role,
          content: isLatestUser ? contextPrefix + m.content : m.content,
          attachments: isLatestUser ? attachments : undefined
        };
      });

      const response = await this.aiService.generateResponse(aiHistory);

      // Add AI response to history
      await this.chatHistoryService.addMessage(sessionId, 'assistant', response);

    } catch (error: any) {
      console.error('Chat error:', error);
      const errorText = `Error: ${error.message || 'Could not connect to AI service.'}`;
      await this.chatHistoryService.addMessage(sessionId, 'assistant', errorText);
    } finally {
      this.isLoading = false;
    }
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(blob);
    });
  }

  sendSuggestedQuestion(question: string) {
    this.messageText = question;
    this.sendMessage();
  }

  async selectDocuments() {
    try {
      const allDocs = await this.documentService.getDocuments();
      if (allDocs.length === 0) {
        const alert = await this.alertController.create({
          header: 'No Documents',
          message: 'You haven\'t uploaded any documents yet.',
          buttons: ['OK']
        });
        await alert.present();
        return;
      }

      const { DocumentSelectorModalComponent } = await import('../../components/document-selector-modal/document-selector-modal.component');

      const modal = await this.modalController.create({
        component: DocumentSelectorModalComponent,
        componentProps: {
          documents: allDocs,
          selectedDocumentIds: this.selectedDocuments.map(d => d.id)
        },
        breakpoints: [0, 0.5, 0.9],
        initialBreakpoint: allDocs.length <= 2 ? 0.5 : 0.9, // Dynamic based on content
        cssClass: 'document-selector-modal',
        handle: false
      });

      await modal.present();

      const { data } = await modal.onWillDismiss();
      if (data) {
        this.selectedDocuments = data;
        if (this.currentSession) {
          this.currentSession.contextDocumentIds = data.map((d: Document) => d.id);
        }
      }
    } catch (error) {
      console.error('Error opening selector:', error);
    }
  }

  removeDocument(docId: string) {
    this.selectedDocuments = this.selectedDocuments.filter(d => d.id !== docId);
  }

  async openHistory() {
    const modal = await this.modalController.create({
      component: ChatHistoryModalComponent
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data) {
      const session = data as ChatSession;
      await this.chatHistoryService.loadSession(session.id);
    }
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.messagesList) {
        const element = this.messagesList.nativeElement;
        element.scrollTop = element.scrollHeight;
      }
    }, 100);
  }
}
