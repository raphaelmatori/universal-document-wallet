import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';


import { ActivatedRoute, Router } from '@angular/router';
import { DocumentCategory, CardCategory, DocumentMetadata, DocumentType } from '../../../../core/models';
import { DocumentService } from '../../services/document.service';

@Component({
  selector: 'app-document-upload',
  templateUrl: './document-upload.page.html',
  styleUrls: ['./document-upload.page.scss'],
  standalone: false
})
export class DocumentUploadPage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;

  selectedFile: File | null = null;
  isLoading = false;
  documentType: DocumentType = DocumentType.DOCUMENT;
  categories: { label: string, labelKey: string, value: string }[] = [];

  documentData = {
    title: '',
    issuer: '',
    date: new Date().toISOString(),
    category: '',
    tags: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private documentService: DocumentService
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const typeParam = params['type'];
      if (typeParam === 'card') {
        this.documentType = DocumentType.CARD;
        this.setupCardCategories();
      } else {
        this.documentType = DocumentType.DOCUMENT;
        this.setupDocumentCategories();
      }
    });
  }

  setupDocumentCategories() {
    this.categories = Object.values(DocumentCategory).map(cat => ({
      label: cat,
      labelKey: `DOCUMENTS.CATEGORIES.${cat.toUpperCase()}`,
      value: cat
    }));
    this.documentData.category = DocumentCategory.OTHER;
  }

  setupCardCategories() {
    this.categories = Object.values(CardCategory).map(cat => ({
      label: cat,
      labelKey: `CARDS.CATEGORIES.${cat.toUpperCase()}`,
      value: cat
    }));
    this.documentData.category = CardCategory.OTHER;
  }

  selectFile() {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const isPdf = file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');

    if ((this.documentType === DocumentType.DOCUMENT && isPdf) ||
      (this.documentType === DocumentType.CARD && isImage)) {
      this.selectedFile = file;

      // Auto-extract metadata if PDF
      if (isPdf) {
        try {
          const metadata = await this.documentService.extractMetadataFromPDF(file);
          if (metadata.title) this.documentData.title = metadata.title;
          if (metadata.issuer) this.documentData.issuer = metadata.issuer;
          if (metadata.date) this.documentData.date = metadata.date.toISOString();
        } catch (error) {
          console.warn('Metadata extraction failed');
        }
      }

      if (!this.documentData.title) {
        this.documentData.title = file.name.replace(/\.[^/.]+$/, "");
      }
    }
  }

  clearFile() {
    this.selectedFile = null;
    this.fileInput.nativeElement.value = '';
  }

  async uploadDocument() {
    if (!this.selectedFile || !this.documentData.title) {
      return;
    }

    try {
      this.isLoading = true;

      // Parse tags
      const tags = this.documentData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const metadata: DocumentMetadata = {
        title: this.documentData.title,
        issuer: this.documentData.issuer,
        date: new Date(this.documentData.date),
        type: this.documentType,
        category: this.documentData.category as any,
        tags: tags
      };

      console.log('Uploading document via service:', metadata);
      await this.documentService.uploadDocument(this.selectedFile, metadata);

      // Navigate back to appropriate list
      if (this.documentType === DocumentType.CARD) {
        this.router.navigate(['/cards']);
      } else {
        this.router.navigate(['/document-list']);
      }
    } catch (error) {
      console.error('Error uploading document:', error);
    } finally {
      this.isLoading = false;
    }
  }
  formatFileSize(bytes: number): string {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}
