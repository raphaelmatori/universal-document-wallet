import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Document, DocumentType } from '../../../../core/models';
import { DocumentService } from '../../services/document.service';
import { FileService } from '../../../../core/services';
import { Share } from '@capacitor/share';

@Component({
    selector: 'app-document-details',
    templateUrl: './document-details.page.html',
    styleUrls: ['./document-details.page.scss'],
    standalone: false
})
export class DocumentDetailsPage implements OnInit {
    document: Document | null = null;
    loading = true;
    showFullscreen = false;
    pdfUrl: SafeResourceUrl | null = null;
    isPdf = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private documentService: DocumentService,
        private fileService: FileService,
        private alertController: AlertController,
        private sanitizer: DomSanitizer
    ) { }

    async ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            await this.loadDocument(id);
        }
    }

    async loadDocument(id: string) {
        try {
            this.loading = true;
            const documents = await this.documentService.getDocuments();
            this.document = documents.find(d => d.id === id) || null;
            this.loading = false;
        } catch (error) {
            console.error('Error loading document:', error);
            this.loading = false;
        }
    }

    async toggleFavorite() {
        if (this.document) {
            this.document.isFavorite = !this.document.isFavorite;
            try {
                await this.documentService.updateDocument(this.document.id, { isFavorite: this.document.isFavorite });
            } catch (error) {
                console.error('Error updating favorite:', error);
                // Revert on error
                this.document.isFavorite = !this.document.isFavorite;
            }
        }
    }

    async viewFile() {
        if (!this.document) return;

        if (this.document.type === DocumentType.CARD) {
            this.isPdf = false;
            this.showFullscreen = true;
        } else {
            try {
                // Get a displayable URL (Blob URL on web, File URI on native)
                const fileUrl = await this.fileService.getDisplayUrl(this.document.filePath);
                if (fileUrl) {
                    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fileUrl);
                    this.isPdf = true;
                    this.showFullscreen = true;
                } else {
                    console.error('Could not get display URL for file:', this.document.filePath);
                }
            } catch (error) {
                console.error('Error viewing file:', error);
            }
        }
    }

    closeFullscreen() {
        this.showFullscreen = false;
        this.pdfUrl = null;
        this.isPdf = false;
    }

    chatAboutDocument() {
        this.router.navigate(['/chat'], { queryParams: { documentId: this.document?.id } });
    }

    editDocument() {
        if (!this.document) return;
        this.router.navigate(['/document-upload'], {
            queryParams: {
                type: this.document.type.toLowerCase(),
                id: this.document.id
            }
        });
    }

    async shareDocument() {
        if (!this.document) return;
        try {
            // Get the actual file URI for sharing
            const uri = await this.fileService.getFileUri(this.document.filePath);

            await Share.share({
                title: this.document.title,
                text: `Check out this ${this.document.type}: ${this.document.title}`,
                url: uri, // Fallback link
                files: [uri], // Share the actual file
                dialogTitle: 'Share Document'
            });
        } catch (error) {
            console.error('Error sharing document:', error);
        }
    }

    async deleteDocument() {
        if (!this.document) return;

        const alert = await this.alertController.create({
            header: 'Delete Document',
            message: `Are you sure you want to delete "${this.document.title}" ? This action cannot be undone.`,
            buttons: [
                {
                    text: 'Cancel',
                    role: 'cancel'
                },
                {
                    text: 'Delete',
                    role: 'destructive',
                    handler: async () => {
                        try {
                            await this.documentService.deleteDocument(this.document!.id);
                            const returnUrl = this.document!.type === DocumentType.CARD ? '/cards' : '/document-list';
                            this.router.navigate([returnUrl]);
                        } catch (error) {
                            console.error('Error deleting document:', error);
                            const errorAlert = await this.alertController.create({
                                header: 'Error',
                                message: 'Failed to delete document. Please try again.',
                                buttons: ['OK']
                            });
                            await errorAlert.present();
                        }
                    }
                }
            ]
        });

        await alert.present();
    }

    formatFileSize(bytes: number): string {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }

    getCategoryLabel(doc: Document | null): string {
        if (!doc) return '';
        const prefix = doc.type === DocumentType.CARD ? 'CARDS' : 'DOCUMENTS';
        return `${prefix}.CATEGORIES.${doc.category.toUpperCase()}`;
    }
}
