import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { CategoryPillComponent } from './category-pill.component';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

const meta: Meta<CategoryPillComponent> = {
    title: 'Components/CategoryPill',
    component: CategoryPillComponent,
    decorators: [
        moduleMetadata({
            imports: [CommonModule, IonicModule.forRoot()],
        }),
    ],
};

export default meta;
type Story = StoryObj<CategoryPillComponent>;

export const Default: Story = {
    args: {
        label: 'All Documents',
        count: 12,
        active: false,
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 20px; background: var(--ion-background-color, #f4f4f4);">
        <app-category-pill [label]="label" [count]="count" [active]="active"></app-category-pill>
      </div>
    `
    })
};

export const Active: Story = {
    args: {
        label: 'Personal',
        count: 5,
        active: true,
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 20px; background: var(--ion-background-color, #f4f4f4);">
        <app-category-pill [label]="label" [count]="count" [active]="active"></app-category-pill>
      </div>
    `
    })
};
