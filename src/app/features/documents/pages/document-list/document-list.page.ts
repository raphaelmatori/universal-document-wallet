import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Document, DocumentCategory, DocumentType } from '../../../../core/models';
import { DocumentService } from '../../services/document.service';

@Component({
  selector: 'app-document-list',
  templateUrl: './document-list.page.html',
  styleUrls: ['./document-list.page.scss'],
  standalone: false
})
export class DocumentListPage implements OnInit {
  documents: Document[] = [];
  filteredDocuments: Document[] = [];
  loading = true;
  searchQuery = '';
  selectedCategory = 'all';
  viewMode: 'list' | 'grid' = 'list';

  categories = [
    { label: 'All', labelKey: 'DOCUMENTS.CATEGORIES.ALL', value: 'all', count: 0 },
    { label: 'Insurance', labelKey: 'DOCUMENTS.CATEGORIES.INSURANCE', value: DocumentCategory.INSURANCE, count: 0 },
    { label: 'Contracts', labelKey: 'DOCUMENTS.CATEGORIES.CONTRACT', value: DocumentCategory.CONTRACT, count: 0 },
    { label: 'Travel', labelKey: 'DOCUMENTS.CATEGORIES.TRAVEL', value: DocumentCategory.TRAVEL, count: 0 },
    { label: 'Health', labelKey: 'DOCUMENTS.CATEGORIES.HEALTH', value: DocumentCategory.HEALTH, count: 0 },
    { label: 'Finance', labelKey: 'DOCUMENTS.CATEGORIES.FINANCE', value: DocumentCategory.FINANCE, count: 0 },
    { label: 'Legal', labelKey: 'DOCUMENTS.CATEGORIES.LEGAL', value: DocumentCategory.LEGAL, count: 0 }
  ];

  constructor(
    private documentService: DocumentService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    // Check for search query from route params
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery = params['search'];
      }
    });
  }

  async ionViewWillEnter() {
    await this.loadDocuments();
  }

  async loadDocuments() {
    try {
      this.loading = true;
      this.documents = await this.documentService.getOnlyDocuments();
      this.updateCategoryCounts();
      this.filterDocuments();
      this.loading = false;
    } catch (error) {
      console.error('Error loading documents:', error);
      this.loading = false;
    }
  }

  updateCategoryCounts() {
    // Reset counts
    this.categories.forEach(cat => cat.count = 0);

    // Count documents per category
    this.documents.forEach(doc => {
      const category = this.categories.find(c => c.value === doc.category);
      if (category) {
        category.count++;
      }
    });

    // Update "All" count
    const allCategory = this.categories.find(c => c.value === 'all');
    if (allCategory) {
      allCategory.count = this.documents.length;
    }
  }

  filterDocuments() {
    let filtered = [...this.documents];

    // Filter by category
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(doc => doc.category === this.selectedCategory);
    }

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(doc =>
        doc.title.toLowerCase().includes(query) ||
        doc.issuer?.toLowerCase().includes(query) ||
        doc.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    this.filteredDocuments = filtered;
  }

  onSearch() {
    this.filterDocuments();
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
    this.filterDocuments();
  }

  viewDocument(doc: Document) {
    this.router.navigate(['/document-details', doc.id]);
  }

  navigateToUpload() {
    this.router.navigate(['/document-upload'], { queryParams: { type: DocumentType.DOCUMENT } });
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}

