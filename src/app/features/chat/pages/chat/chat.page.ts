import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { IonContent, AlertController, ModalController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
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
  @ViewChild(IonContent, { static: false }) content!: IonContent;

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
    'CHAT.SUGGESTIONS.DETAILS',
    'CHAT.SUGGESTIONS.SUMMARY',
    'CHAT.SUGGESTIONS.DATES',
    'CHAT.SUGGESTIONS.AMOUNT'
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
    private sanitizer: DomSanitizer,
    private translate: TranslateService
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
      ? `${await this.translate.get('CHAT.TITLE').toPromise()} - ${initialDocs[0].title}`
      : await this.translate.get('CHAT.NEW_CHAT').toPromise();

    this.selectedDocuments = initialDocs;
    const session = await this.chatHistoryService.createSession(title, initialDocs.map(d => d.id));

    // Add initial AI message to the new session
    const initialText = await this.translate.get('CHAT.WELCOME_MSG').toPromise();
    await this.chatHistoryService.addMessage(session.id, 'assistant', initialText);
  }

  private async loadSelectedDocuments(docIds: string[]) {
    if (!docIds || docIds.length === 0) {
      this.selectedDocuments = [];
      return;
    }

    try {
      // Fetch all docs in parallel for better performance
      const docs = await Promise.all(
        docIds.map(id => this.documentService.getDocumentById(id))
      );

      // Filter out any nulls if a document was deleted
      this.selectedDocuments = docs.filter((d): d is Document => d !== null);
    } catch (error) {
      console.error('Error loading documents for context:', error);
      this.selectedDocuments = [];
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
    this.scrollToBottom();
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
      // Auto-clear context after sending so documents aren't sent repeatedly
      await this.clearContext();
    }
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(blob);
    });
  }

  async sendSuggestedQuestion(questionKey: string) {
    this.messageText = await this.translate.get(questionKey).toPromise();
    this.sendMessage();
  }

  async selectDocuments() {
    try {
      // Use getOnlyDocuments to exclude cards per user request
      const allDocs = await this.documentService.getOnlyDocuments();
      if (allDocs.length === 0) {
        const alert = await this.alertController.create({
          header: 'No Documents',
          message: 'You haven\'t uploaded any PDF documents yet.',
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
          selectedDocumentIds: this.selectedDocuments.map(d => d.id),
          currentSessionId: this.currentSession?.id
        },
        breakpoints: [0, 0.5, 0.9],
        initialBreakpoint: allDocs.length <= 4 ? 0.5 : 0.9,
        cssClass: 'document-selector-modal',
        handle: true
      });

      await modal.present();

      const { data } = await modal.onWillDismiss();
      if (data) {
        // Immediate UI update
        this.selectedDocuments = [...data];

        // Persist to session
        if (!this.currentSession) {
          await this.createNewChat(this.selectedDocuments);
        } else {
          const docIds = this.selectedDocuments.map(d => d.id);
          await this.chatHistoryService.updateSession(this.currentSession.id, {
            contextDocumentIds: docIds
          });
        }
      }
    } catch (error) {
      console.error('Error opening selector:', error);
    }
  }

  async clearContext() {
    this.selectedDocuments = [];
    if (this.currentSession) {
      await this.chatHistoryService.updateSession(this.currentSession.id, {
        contextDocumentIds: []
      });
    }
  }

  async removeDocument(docId: string) {
    this.selectedDocuments = this.selectedDocuments.filter(d => d.id !== docId);
    if (this.currentSession) {
      await this.chatHistoryService.updateSession(this.currentSession.id, {
        contextDocumentIds: this.selectedDocuments.map(d => d.id)
      });
    }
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
      if (this.content) {
        this.content.scrollToBottom(300);
      }
    }, 100);
  }
}
