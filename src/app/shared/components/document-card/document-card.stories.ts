import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { DocumentCardComponent } from './document-card.component';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

// Mock Translation Service
const translateServiceMock = {
    get: (key: string) => of(key),
    instant: (key: string) => key,
    onLangChange: of({}),
    onTranslationChange: of({}),
    onDefaultLangChange: of({}),
};

const mockDoc = {
    title: 'Passport Copy',
    issuer: 'Gov Authority',
    createdAt: new Date(),
    fileSize: 1024 * 542,
    isFavorite: true,
    tags: ['ID', 'Travel']
};

const meta: Meta<DocumentCardComponent> = {
    title: 'Components/DocumentCard',
    component: DocumentCardComponent,
    decorators: [
        moduleMetadata({
            imports: [
                CommonModule,
                IonicModule.forRoot(),
                TranslateModule.forRoot()
            ],
            providers: [
                { provide: TranslateService, useValue: translateServiceMock }
            ]
        }),
    ],
    argTypes: {
        viewMode: {
            control: 'radio',
            options: ['list', 'grid'],
        },
    },
};

export default meta;
type Story = StoryObj<DocumentCardComponent>;

export const ListMode: Story = {
    args: {
        doc: mockDoc,
        viewMode: 'list',
        animationDelay: '0s',
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 20px; max-width: 400px; background: var(--ion-background-color, #f4f4f4);">
        <app-document-card [doc]="doc" [viewMode]="viewMode" [animationDelay]="animationDelay"></app-document-card>
      </div>
    `,
    }),
};

export const GridMode: Story = {
    args: {
        doc: { ...mockDoc, thumbnailUrl: 'https://picsum.photos/400/400' },
        viewMode: 'grid',
        animationDelay: '0s',
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 20px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; background: var(--ion-background-color, #f4f4f4);">
        <app-document-card [doc]="doc" [viewMode]="viewMode" [animationDelay]="animationDelay"></app-document-card>
      </div>
    `,
    }),
};

export const GridPlaceholder: Story = {
    args: {
        doc: { ...mockDoc, thumbnailUrl: null },
        viewMode: 'grid',
        animationDelay: '0s',
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 20px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; background: var(--ion-background-color, #f4f4f4);">
        <app-document-card [doc]="doc" [viewMode]="viewMode" [animationDelay]="animationDelay"></app-document-card>
      </div>
    `,
    }),
};
