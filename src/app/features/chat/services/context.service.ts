import { Injectable } from '@angular/core';
import { Document } from '../../../core/models';
import { DocumentContext } from '../../../core/models';
import { DocumentService } from '../../documents/services/document.service';
import { PdfService } from '../../documents/services/pdf.service';

@Injectable({
    providedIn: 'root'
})
export class ContextService {
    constructor(
        private documentService: DocumentService,
        private pdfService: PdfService
    ) { }

    async prepareContext(documents: Document[]): Promise<DocumentContext[]> {
        const contexts: DocumentContext[] = [];

        for (const doc of documents) {
            try {
                const text = await this.documentService.getDocumentText(doc.id);
                const chunks = this.pdfService.chunkText(text, 2000);

                // Use first chunk or combine multiple chunks if small enough
                const content = chunks.length > 0 ? chunks[0] : text.substring(0, 8000);

                contexts.push({
                    documentId: doc.id,
                    title: doc.title,
                    content
                });
            } catch (error) {
                console.error(`Error preparing context for document ${doc.id}:`, error);
            }
        }

        return contexts;
    }

    async extractRelevantSections(text: string, query: string): Promise<string[]> {
        // Simple keyword-based extraction
        const keywords = query.toLowerCase().split(' ').filter(word => word.length > 3);
        const sentences = text.split(/[.!?]\s+/);

        const relevantSentences = sentences.filter(sentence => {
            const lowerSentence = sentence.toLowerCase();
            return keywords.some(keyword => lowerSentence.includes(keyword));
        });

        return relevantSentences.slice(0, 10); // Return top 10 relevant sentences
    }
}
