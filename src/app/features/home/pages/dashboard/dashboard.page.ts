import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Document, DocumentType } from '../../../../core/models';
import { DocumentService } from '../../../documents/services/document.service';
import { ChatHistoryService } from '../../../chat/services/chat-history.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false
})
export class DashboardPage {
  documentCount = 0;
  chatCount = 0;
  recentDocuments: Document[] = [];
  favoriteDocuments: Document[] = [];
  loading = true;

  constructor(
    private documentService: DocumentService,
    private chatHistoryService: ChatHistoryService,
    private router: Router
  ) { }

  async ionViewWillEnter() {
    await this.loadDashboardData();
  }

  async loadDashboardData() {
    try {
      this.loading = true;

      // Load statistics
      this.documentCount = await this.documentService.getDocumentCount(DocumentType.DOCUMENT);
      this.chatCount = await this.chatHistoryService.getSessionCount();

      // Load recent documents
      this.recentDocuments = await this.documentService.getRecentDocuments(5, DocumentType.DOCUMENT);

      // Load favorite documents
      this.favoriteDocuments = await this.documentService.getFavoriteDocuments(DocumentType.DOCUMENT);

      this.loading = false;
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      this.loading = false;
    }
  }

  navigateToDocuments() {
    this.router.navigate(['/document-list']);
  }

  navigateToChat() {
    this.router.navigate(['/chat']);
  }

  navigateToUpload() {
    this.router.navigate(['/document-upload'], { queryParams: { type: DocumentType.DOCUMENT } });
  }

  navigateToSettings() {
    this.router.navigate(['/settings']);
  }

  navigateToDocument(doc: Document) {
    this.router.navigate(['/document-details', doc.id]);
  }

  onSearch(event: any) {
    const query = event.target.value?.toLowerCase();
    if (query) {
      this.router.navigate(['/document-list'], { queryParams: { search: query } });
    }
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  async doRefresh(event: any) {
    await this.loadDashboardData();
    event.target.complete();
  }
}

