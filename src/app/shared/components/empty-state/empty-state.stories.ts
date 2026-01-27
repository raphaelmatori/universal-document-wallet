import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { EmptyStateComponent } from './empty-state.component';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

const meta: Meta<EmptyStateComponent> = {
    title: 'Components/EmptyState',
    component: EmptyStateComponent,
    decorators: [
        moduleMetadata({
            imports: [CommonModule, IonicModule.forRoot()],
        }),
    ],
};

export default meta;
type Story = StoryObj<EmptyStateComponent>;

export const Default: Story = {
    args: {
        icon: 'document-text-outline',
        title: 'No Documents Yet',
        message: 'Start by uploading your first document to your secure vault.',
    },
};

export const Search: Story = {
    args: {
        icon: 'search-outline',
        title: 'No Results Found',
        message: 'We couldn\'t find any documents matching your search.',
    },
};
