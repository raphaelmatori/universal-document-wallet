import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { GlassCardComponent } from './glass-card.component';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

const meta: Meta<GlassCardComponent> = {
    title: 'Components/GlassCard',
    component: GlassCardComponent,
    decorators: [
        moduleMetadata({
            imports: [CommonModule, IonicModule.forRoot()],
        }),
    ],
};

export default meta;
type Story = StoryObj<GlassCardComponent>;

export const Default: Story = {
    args: {
        strong: false,
        noPadding: false,
        hover: true,
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 40px; background: #1a1a1a; min-height: 200px;">
        <app-glass-card [strong]="strong" [noPadding]="noPadding" [hover]="hover">
            <div style="color: white; padding: 20px;">
                <h3>Glass Card Content</h3>
                <p>This is basic content inside a glass card.</p>
            </div>
        </app-glass-card>
      </div>
    `
    })
};

export const Strong: Story = {
    args: {
        strong: true,
        noPadding: false,
        hover: false,
    },
    render: (args) => ({
        props: args,
        template: `
      <div style="padding: 40px; background: #1a1a1a; min-height: 200px;">
        <app-glass-card [strong]="strong" [noPadding]="noPadding" [hover]="hover">
            <div style="color: white; padding: 20px;">
                <h3>Strong Glass Card</h3>
                <p>More opaque background for better readability on complex backgrounds.</p>
            </div>
        </app-glass-card>
      </div>
    `
    })
};
