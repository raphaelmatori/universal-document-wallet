import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { DocumentCategory, DocumentMetadata } from '../../../../core/models';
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

  documentData = {
    title: '',
    issuer: '',
    date: new Date().toISOString(), // Default to today
    category: 'OTHER',
    tags: ''
  };

  constructor(
    private router: Router,
    private documentService: DocumentService
  ) { }

  ngOnInit() {
  }

  selectFile() {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.selectedFile = file;

      // Auto-extract metadata from PDF
      try {
        const metadata = await this.documentService.extractMetadataFromPDF(file);
        if (metadata.title) this.documentData.title = metadata.title;
        if (metadata.issuer) this.documentData.issuer = metadata.issuer;
        if (metadata.date) this.documentData.date = metadata.date.toISOString();
      } catch (error) {
        console.warn('Metadata extraction failed, falling back to basic info');
        if (!this.documentData.title) {
          this.documentData.title = file.name.replace('.pdf', '');
        }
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

      // Map string category to Enum
      let category = DocumentCategory.OTHER;
      const formCategory = this.documentData.category.toUpperCase();
      if (Object.values(DocumentCategory).includes(formCategory as DocumentCategory)) {
        category = formCategory as DocumentCategory;
      }

      // Parse tags
      const tags = this.documentData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const metadata: DocumentMetadata = {
        title: this.documentData.title,
        issuer: this.documentData.issuer,
        date: new Date(this.documentData.date),
        category: category,
        tags: tags
      };

      console.log('Uploading document via service:', metadata);
      await this.documentService.uploadDocument(this.selectedFile, metadata);

      // Navigate back to documents list
      this.router.navigate(['/document-list']);
    } catch (error) {
      console.error('Error uploading document:', error);
    } finally {
      this.isLoading = false;
    }
  }
}

