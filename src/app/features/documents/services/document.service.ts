import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { Document, DocumentCategory, CardCategory, DocumentFilter, DocumentMetadata, DocumentType } from '../../../core/models';
import { StorageService, FileService } from '../../../core/services';
import { PdfService } from './pdf.service';

@Injectable({
    providedIn: 'root'
})
export class DocumentService {
    private documentsSubject = new BehaviorSubject<Document[]>([]);
    public documents$ = this.documentsSubject.asObservable();

    constructor(
        private storageService: StorageService,
        private fileService: FileService,
        private pdfService: PdfService
    ) {
        this.loadDocuments();
    }

    async uploadDocument(file: File, metadata: DocumentMetadata): Promise<Document> {
        try {
            const documentId = uuidv4();
            const now = new Date();

            // Save PDF file
            const filePath = await this.fileService.saveFile(file, documentId);

            // Generate thumbnail
            let thumbnailPath: string | undefined;
            const isPdf = file.type === 'application/pdf';

            if (isPdf) {
                try {
                    const thumbnail = await this.pdfService.generateThumbnail(file);
                    thumbnailPath = await this.fileService.saveThumbnail(thumbnail, documentId);
                } catch (error) {
                    console.warn('Failed to generate thumbnail:', error);
                }
            } else if (file.type.startsWith('image/')) {
                // For images, the file itself is the thumbnail (or we could resize it)
                // To keep it simple, we save it as a thumbnail too or just reuse the path
                try {
                    thumbnailPath = await this.fileService.saveThumbnail(file, documentId);
                } catch (error) {
                    console.warn('Failed to save image as thumbnail:', error);
                }
            }

            // Create document object
            const document: Document = {
                id: documentId,
                title: metadata.title,
                issuer: metadata.issuer,
                date: metadata.date,
                type: metadata.type || DocumentType.DOCUMENT,
                category: metadata.category,
                tags: metadata.tags || [],
                filePath,
                fileSize: file.size,
                thumbnailPath,
                isFavorite: false,
                createdAt: now,
                updatedAt: now
            };

            // Save to database
            await this.storageService.saveDocument(document);

            // Reload documents
            await this.loadDocuments();

            return document;
        } catch (error) {
            console.error('Error uploading document:', error);
            throw error;
        }
    }

    async getDocuments(filter?: DocumentFilter): Promise<Document[]> {
        try {
            let documents = await this.storageService.getDocuments(filter);

            // Additional client-side filtering for tags
            if (filter?.tags && filter.tags.length > 0) {
                documents = documents.filter(doc =>
                    filter.tags!.some(tag => doc.tags.includes(tag))
                );
            }

            return documents;
        } catch (error) {
            console.error('Error getting documents:', error);
            throw error;
        }
    }

    async getDocumentById(id: string): Promise<Document | null> {
        try {
            return await this.storageService.getDocumentById(id);
        } catch (error) {
            console.error('Error getting document by ID:', error);
            throw error;
        }
    }

    async updateDocument(id: string, updates: Partial<Document>): Promise<Document> {
        try {
            await this.storageService.updateDocument(id, {
                ...updates,
                updatedAt: new Date()
            });

            await this.loadDocuments();

            const updated = await this.getDocumentById(id);
            if (!updated) {
                throw new Error('Document not found after update');
            }

            return updated;
        } catch (error) {
            console.error('Error updating document:', error);
            throw error;
        }
    }

    async deleteDocument(id: string): Promise<void> {
        try {
            // Get document to find file paths
            const document = await this.getDocumentById(id);
            if (!document) {
                throw new Error('Document not found');
            }

            // Delete files
            await this.fileService.deleteFile(document.filePath);
            if (document.thumbnailPath) {
                try {
                    await this.fileService.deleteFile(document.thumbnailPath);
                } catch (error) {
                    console.warn('Failed to delete thumbnail:', error);
                }
            }

            // Delete from database
            await this.storageService.deleteDocument(id);

            // Reload documents
            await this.loadDocuments();
        } catch (error) {
            console.error('Error deleting document:', error);
            throw error;
        }
    }

    async searchDocuments(query: string): Promise<Document[]> {
        try {
            return await this.getDocuments({ searchQuery: query });
        } catch (error) {
            console.error('Error searching documents:', error);
            throw error;
        }
    }

    async extractMetadataFromPDF(file: File): Promise<Partial<DocumentMetadata>> {
        try {
            const pdfMetadata = await this.pdfService.extractMetadata(file);

            return {
                title: pdfMetadata.title || file.name.replace('.pdf', ''),
                issuer: pdfMetadata.author,
                date: pdfMetadata.creationDate
            };
        } catch (error) {
            console.error('Error extracting metadata:', error);
            return {
                title: file.name.replace('.pdf', '')
            };
        }
    }

    async getDocumentText(documentId: string): Promise<string> {
        try {
            const document = await this.getDocumentById(documentId);
            if (!document) {
                throw new Error('Document not found');
            }

            if (!document.filePath.toLowerCase().endsWith('.pdf')) {
                return ''; // Return empty for images for now
            }

            const fileBlob = await this.fileService.getFile(document.filePath);
            const file = new File([fileBlob], 'document.pdf', { type: 'application/pdf' });

            return await this.pdfService.extractText(file);
        } catch (error) {
            console.error('Error getting document text:', error);
            throw error;
        }
    }

    async toggleFavorite(id: string): Promise<void> {
        try {
            const document = await this.getDocumentById(id);
            if (!document) {
                throw new Error('Document not found');
            }

            await this.updateDocument(id, {
                isFavorite: !document.isFavorite
            });
        } catch (error) {
            console.error('Error toggling favorite:', error);
            throw error;
        }
    }

    async getRecentDocuments(limit: number = 5, type?: DocumentType): Promise<Document[]> {
        try {
            const allDocuments = await this.getDocuments({ type });
            return allDocuments.slice(0, limit);
        } catch (error) {
            console.error('Error getting recent documents:', error);
            throw error;
        }
    }

    async getFavoriteDocuments(type?: DocumentType): Promise<Document[]> {
        try {
            const allDocuments = await this.getDocuments({ type });
            return allDocuments.filter(doc => doc.isFavorite);
        } catch (error) {
            console.error('Error getting favorite documents:', error);
            throw error;
        }
    }

    async getDocumentsByCategory(category: DocumentCategory): Promise<Document[]> {
        try {
            return await this.getDocuments({ category });
        } catch (error) {
            console.error('Error getting documents by category:', error);
            throw error;
        }
    }

    async getDocumentCount(type?: DocumentType): Promise<number> {
        try {
            const documents = await this.getDocuments({ type });
            return documents.length;
        } catch (error) {
            console.error('Error getting document count:', error);
            return 0;
        }
    }

    async getOnlyDocuments(filter?: Partial<DocumentFilter>): Promise<Document[]> {
        return this.getDocuments({ ...filter, type: DocumentType.DOCUMENT });
    }

    async getOnlyCards(filter?: Partial<DocumentFilter>): Promise<Document[]> {
        return this.getDocuments({ ...filter, type: DocumentType.CARD });
    }

    private async loadDocuments(): Promise<void> {
        try {
            const documents = await this.getDocuments();
            this.documentsSubject.next(documents);
        } catch (error) {
            console.error('Error loading documents:', error);
        }
    }
}
