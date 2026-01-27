import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { PageHeaderComponent } from './page-header.component';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

const translateServiceMock = {
  get: (key: string) => of(key),
  instant: (key: string) => key,
  onLangChange: of({}),
  onTranslationChange: of({}),
  onDefaultLangChange: of({}),
};

const meta: Meta<PageHeaderComponent> = {
  title: 'Components/PageHeader',
  component: PageHeaderComponent,
  decorators: [
    moduleMetadata({
      imports: [
        CommonModule,
        IonicModule.forRoot(),
        RouterTestingModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: TranslateService, useValue: translateServiceMock }
      ]
    }),
  ],
};

export default meta;
type Story = StoryObj<PageHeaderComponent>;

export const Default: Story = {
  args: {
    title: 'Documents',
    backLink: '/dashboard',
    showBack: true,
    animate: false
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="background: var(--ion-background-color, #f4f4f4); min-height: 100px;">
        <app-page-header [title]="title" [backLink]="backLink" [showBack]="showBack" [animate]="animate"></app-page-header>
      </div>
    `
  })
};

export const WithActions: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="background: var(--ion-background-color, #f4f4f4); min-height: 100px;">
        <app-page-header [title]="title" [showBack]="showBack" [animate]="animate">
          <ion-button actions fill="clear" class="header-btn colored">
            <ion-icon slot="icon-only" name="add-outline"></ion-icon>
          </ion-button>
        </app-page-header>
      </div>
    `,
  }),
  args: {
    title: 'My Files',
    showBack: true,
    animate: false
  },
};

export const CustomTitle: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="background: var(--ion-background-color, #f4f4f4); min-height: 100px;">
        <app-page-header [showBack]="false" [animate]="args.animate">
          <div customTitle style="display: flex; align-items: center; gap: 8px;">
            <ion-icon name="shield-checkmark" style="color: #6366f1; font-size: 24px;"></ion-icon>
            <span style="font-family: 'Space Grotesk'; font-weight: 700; font-size: 18px;">Vault</span>
          </div>
        </app-page-header>
      </div>
    `,
  }),
};
