import { Injectable } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFMetadata } from '../../../core/models';

// Configure PDF.js worker using unpkg for version 5+ compatibility
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

@Injectable({
    providedIn: 'root'
})
export class PdfService {
    constructor() { }

    async extractText(file: File): Promise<string> {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

            let fullText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items
                    .map((item: any) => item.str)
                    .join(' ');
                fullText += pageText + '\n';
            }

            return fullText.trim();
        } catch (error) {
            console.error('Error extracting text from PDF:', error);
            throw error;
        }
    }

    async extractMetadata(file: File): Promise<PDFMetadata> {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            const metadata = await pdf.getMetadata();

            const info = metadata.info as any;

            return {
                title: info.Title || undefined,
                author: info.Author || undefined,
                subject: info.Subject || undefined,
                keywords: info.Keywords || undefined,
                creationDate: info.CreationDate ? this.parsePDFDate(info.CreationDate) : undefined,
                modificationDate: info.ModDate ? this.parsePDFDate(info.ModDate) : undefined,
                pageCount: pdf.numPages
            };
        } catch (error) {
            console.error('Error extracting metadata from PDF:', error);
            throw error;
        }
    }

    async generateThumbnail(file: File, scale: number = 0.5): Promise<Blob> {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            const page = await pdf.getPage(1); // Get first page

            const viewport = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (!context) {
                throw new Error('Could not get canvas context');
            }

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext: any = {
                canvasContext: context,
                viewport: viewport
            };

            await page.render(renderContext).promise;

            return new Promise((resolve, reject) => {
                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Failed to generate thumbnail'));
                    }
                }, 'image/png');
            });
        } catch (error) {
            console.error('Error generating thumbnail:', error);
            throw error;
        }
    }

    chunkText(text: string, maxTokens: number = 2000): string[] {
        // Simple chunking by character count (approximate tokens)
        // For more accurate chunking, use a tokenizer library
        const chunks: string[] = [];
        const approximateCharsPerToken = 4;
        const maxChars = maxTokens * approximateCharsPerToken;

        let currentChunk = '';
        const sentences = text.split(/[.!?]\s+/);

        for (const sentence of sentences) {
            if ((currentChunk + sentence).length > maxChars) {
                if (currentChunk) {
                    chunks.push(currentChunk.trim());
                    currentChunk = '';
                }

                // If single sentence is too long, split by words
                if (sentence.length > maxChars) {
                    const words = sentence.split(' ');
                    for (const word of words) {
                        if ((currentChunk + ' ' + word).length > maxChars) {
                            chunks.push(currentChunk.trim());
                            currentChunk = word;
                        } else {
                            currentChunk += ' ' + word;
                        }
                    }
                } else {
                    currentChunk = sentence;
                }
            } else {
                currentChunk += (currentChunk ? '. ' : '') + sentence;
            }
        }

        if (currentChunk) {
            chunks.push(currentChunk.trim());
        }

        return chunks;
    }

    private parsePDFDate(dateString: string): Date | undefined {
        try {
            // PDF date format: D:YYYYMMDDHHmmSSOHH'mm'
            if (dateString.startsWith('D:')) {
                const year = parseInt(dateString.substring(2, 6), 10);
                const month = parseInt(dateString.substring(6, 8), 10) - 1;
                const day = parseInt(dateString.substring(8, 10), 10);
                const hour = parseInt(dateString.substring(10, 12), 10) || 0;
                const minute = parseInt(dateString.substring(12, 14), 10) || 0;
                const second = parseInt(dateString.substring(14, 16), 10) || 0;

                return new Date(year, month, day, hour, minute, second);
            }
            return new Date(dateString);
        } catch (error) {
            console.error('Error parsing PDF date:', error);
            return undefined;
        }
    }
}
