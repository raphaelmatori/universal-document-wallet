export interface Document {
  id: string;
  title: string;
  issuer?: string;
  date?: Date;
  category: DocumentCategory;
  tags: string[];
  filePath: string;
  fileSize: number;
  thumbnailPath?: string;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum DocumentCategory {
  INSURANCE = 'Insurance',
  CONTRACT = 'Contract',
  TRAVEL = 'Travel',
  HEALTH = 'Health',
  FINANCE = 'Finance',
  LEGAL = 'Legal',
  OTHER = 'Other'
}

export interface DocumentMetadata {
  title: string;
  issuer?: string;
  date?: Date;
  category: DocumentCategory;
  tags?: string[];
}

export interface DocumentFilter {
  category?: DocumentCategory;
  tags?: string[];
  dateFrom?: Date;
  dateTo?: Date;
  searchQuery?: string;
}

export interface PDFMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creationDate?: Date;
  modificationDate?: Date;
  pageCount?: number;
}
