import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./features/home/pages/dashboard/dashboard.module').then(m => m.DashboardPageModule)
  },
  {
    path: 'document-list',
    loadChildren: () => import('./features/documents/pages/document-list/document-list.module').then(m => m.DocumentListPageModule)
  },
  {
    path: 'cards',
    loadChildren: () => import('./features/documents/pages/cards/cards.module').then(m => m.CardsPageModule)
  },
  {
    path: 'document-upload',
    loadChildren: () => import('./features/documents/pages/document-upload/document-upload.module').then(m => m.DocumentUploadPageModule)
  },
  {
    path: 'document-details/:id',
    loadChildren: () => import('./features/documents/pages/document-details/document-details.module').then(m => m.DocumentDetailsPageModule)
  },
  {
    path: 'chat',
    loadChildren: () => import('./features/chat/pages/chat/chat.module').then(m => m.ChatPageModule)
  },
  {
    path: 'settings',
    loadChildren: () => import('./features/settings/pages/settings/settings.module').then(m => m.SettingsPageModule)
  },
  {
    path: 'agenda',
    loadChildren: () => import('./features/agenda/agenda.module').then(m => m.AgendaPageModule)
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
