import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Document, CardCategory, DocumentType, DocumentFilter } from '../../../../core/models';
import { DocumentService } from '../../services/document.service';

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

    categories = [
        { label: 'All', value: 'all', count: 0 },
        { label: 'Loyalty', value: CardCategory.LOYALTY, count: 0 },
        { label: 'Tickets', value: CardCategory.TICKET, count: 0 },
        { label: 'IDs', value: CardCategory.ID, count: 0 },
        { label: 'Other', value: CardCategory.OTHER, count: 0 }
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
        if (this.selectedCategory === 'all') {
            this.filteredCards = [...this.cards];
        } else {
            this.filteredCards = this.cards.filter(card => card.category === this.selectedCategory);
        }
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

    closeFullscreen(event?: Event) {
        if (event) {
            event.stopPropagation();
        }
        this.showFullscreen = false;
        this.selectedCard = null;
    }

    navigateToUpload() {
        this.router.navigate(['/document-upload'], { queryParams: { type: DocumentType.CARD } });
    }
}
