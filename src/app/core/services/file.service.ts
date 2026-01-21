import { Injectable } from '@angular/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

@Injectable({
    providedIn: 'root'
})
export class FileService {
    private readonly DOCUMENTS_DIR = 'documents';
    private readonly THUMBNAILS_DIR = 'thumbnails';

    constructor() {
        this.initDirectories();
    }

    private async initDirectories(): Promise<void> {
        try {
            // Create documents directory
            await Filesystem.mkdir({
                path: this.DOCUMENTS_DIR,
                directory: Directory.Data,
                recursive: true
            });

            // Create thumbnails directory
            await Filesystem.mkdir({
                path: this.THUMBNAILS_DIR,
                directory: Directory.Data,
                recursive: true
            });
        } catch (error: any) {
            // Directory might already exist, ignore error
            if (error.message && !error.message.includes('exists')) {
                console.error('Error creating directories:', error);
            }
        }
    }

    async saveFile(file: File, documentId: string): Promise<string> {
        try {
            const base64Data = await this.fileToBase64(file);
            const fileName = `${documentId}.pdf`;
            const filePath = `${this.DOCUMENTS_DIR}/${fileName}`;

            console.log(`Writing file to: ${filePath} (Dir: Data)`);
            await Filesystem.writeFile({
                path: filePath,
                data: base64Data,
                directory: Directory.Data
            });

            return filePath;
        } catch (error) {
            console.error('Error saving file:', error);
            throw error;
        }
    }

    async getFile(filePath: string): Promise<Blob> {
        try {
            console.log(`Reading file from: ${filePath} (Dir: Data)`);
            const result = await Filesystem.readFile({
                path: filePath,
                directory: Directory.Data
            });

            return this.base64ToBlob(result.data as string, 'application/pdf');
        } catch (error) {
            console.error(`Error reading file at ${filePath}:`, error);
            throw error;
        }
    }

    async deleteFile(filePath: string): Promise<void> {
        try {
            await Filesystem.deleteFile({
                path: filePath,
                directory: Directory.Data
            });
        } catch (error) {
            console.error('Error deleting file:', error);
            throw error;
        }
    }

    async saveThumbnail(thumbnail: Blob, documentId: string): Promise<string> {
        try {
            const base64Data = await this.blobToBase64(thumbnail);
            const fileName = `${documentId}.png`;
            const filePath = `${this.THUMBNAILS_DIR}/${fileName}`;

            await Filesystem.writeFile({
                path: filePath,
                data: base64Data,
                directory: Directory.Data
            });

            return filePath;
        } catch (error) {
            console.error('Error saving thumbnail:', error);
            throw error;
        }
    }

    async getThumbnail(thumbnailPath: string): Promise<Blob> {
        try {
            const result = await Filesystem.readFile({
                path: thumbnailPath,
                directory: Directory.Data
            });

            return this.base64ToBlob(result.data as string, 'image/png');
        } catch (error) {
            console.error('Error reading thumbnail:', error);
            throw error;
        }
    }

    async getFileUri(filePath: string): Promise<string> {
        try {
            const result = await Filesystem.getUri({
                path: filePath,
                directory: Directory.Data
            });
            return result.uri;
        } catch (error) {
            console.error('Error getting file URI:', error);
            throw error;
        }
    }

    // Helper methods
    private fileToBase64(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const base64 = (reader.result as string).split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    private blobToBase64(blob: Blob): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const base64 = (reader.result as string).split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    private base64ToBlob(base64: string, mimeType: string): Blob {
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: mimeType });
    }
}
