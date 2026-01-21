export interface Document {
  id: string;
  title: string;
  issuer?: string;
  date?: Date;
  type: DocumentType;
  category: DocumentCategory | CardCategory;
  tags: string[];
  filePath: string;
  fileSize: number;
  thumbnailPath?: string;
  fileUrl?: string;
  thumbnailUrl?: string;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum DocumentType {
  DOCUMENT = 'document',
  CARD = 'card'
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

export enum CardCategory {
  LOYALTY = 'Loyalty',
  TICKET = 'Ticket',
  ID = 'ID',
  OTHER = 'Other'
}

export interface DocumentMetadata {
  title: string;
  issuer?: string;
  date?: Date;
  type?: DocumentType;
  category: DocumentCategory | CardCategory;
  tags?: string[];
}

export interface DocumentFilter {
  type?: DocumentType;
  category?: DocumentCategory | CardCategory;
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
