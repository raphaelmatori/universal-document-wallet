import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Document, CardCategory, DocumentType, DocumentFilter } from '../../../../core/models';
import { DocumentService } from '../../services/document.service';
import { register } from 'swiper/element/bundle';

// Register Swiper custom elements
register();

@Component({
    selector: 'app-cards',
    templateUrl: './cards.page.html',
    styleUrls: ['./cards.page.scss'],
    standalone: false
})
export class CardsPage implements OnInit {
    cards: Document[] = [];
    filteredCards: Document[] = [];
    loading = true;
    showFullscreen = false;
    selectedCard: Document | null = null;
    selectedCategory = 'all';
    searchQuery = '';

    categories = [
        { label: 'All', labelKey: 'CARDS.CATEGORIES.ALL', value: 'all', count: 0 },
        { label: 'Loyalty', labelKey: 'CARDS.CATEGORIES.LOYALTY', value: CardCategory.LOYALTY, count: 0 },
        { label: 'Tickets', labelKey: 'CARDS.CATEGORIES.TICKET', value: CardCategory.TICKET, count: 0 },
        { label: 'IDs', labelKey: 'CARDS.CATEGORIES.ID', value: CardCategory.ID, count: 0 },
        { label: 'Other', labelKey: 'CARDS.CATEGORIES.OTHER', value: CardCategory.OTHER, count: 0 }
    ];

    constructor(
        private documentService: DocumentService,
        private router: Router
    ) { }

    ngOnInit() {
    }

    async ionViewWillEnter() {
        await this.loadCards();
    }

    async loadCards() {
        try {
            this.loading = true;
            this.cards = await this.documentService.getOnlyCards();
            this.updateCategoryCounts();
            this.filterCards();
            this.loading = false;
        } catch (error) {
            console.error('Error loading cards:', error);
            this.loading = false;
        }
    }

    updateCategoryCounts() {
        this.categories.forEach(cat => cat.count = 0);
        this.cards.forEach(card => {
            const category = this.categories.find(c => c.value === card.category);
            if (category) {
                category.count++;
            }
        });
        const allCategory = this.categories.find(c => c.value === 'all');
        if (allCategory) {
            allCategory.count = this.cards.length;
        }
    }

    filterCards() {
        let filtered = [...this.cards];

        // Filter by category
        if (this.selectedCategory !== 'all') {
            filtered = filtered.filter(card => card.category === this.selectedCategory);
        }

        // Filter by search query
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(card =>
                card.title.toLowerCase().includes(query) ||
                card.issuer?.toLowerCase().includes(query) ||
                card.tags?.some(tag => tag.toLowerCase().includes(query))
            );
        }

        this.filteredCards = filtered;
    }

    onSearch() {
        this.filterCards();
    }

    selectCategory(category: string) {
        this.selectedCategory = category;
        this.filterCards();
    }

    viewCard(card: Document) {
        this.selectedCard = card;
        this.showFullscreen = true;
        // In a real app with native access, we would set screen brightness here
        console.log('Showing card in fullscreen. Requesting full brightness...');
    }

    viewCardDetails(card: Document) {
        this.router.navigate(['/document-details', card.id]);
    }

    closeFullscreen(event?: Event) {
        if (event) {
            event.stopPropagation();
        }
        this.showFullscreen = false;
        this.selectedCard = null;
    }

    get currentIndex(): number {
        if (!this.selectedCard) return 0;
        return this.filteredCards.findIndex(c => c.id === this.selectedCard!.id);
    }

    navigateToUpload() {
        this.router.navigate(['/document-upload'], { queryParams: { type: DocumentType.CARD } });
    }
}
