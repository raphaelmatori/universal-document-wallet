# Architecture

## Technical Stack
- **Framework**: [Ionic 7](https://ionicframework.com/) + [Angular](https://angular.io/)
- **Database**: [SQLite](https://sqlite.org/) (via [@capacitor-community/sqlite](https://github.com/capacitor-community/sqlite))
- **Storage**: Capacitor Filesystem + Preferences
- **PDF Processing**: [PDF.js](https://mozilla.github.io/pdf.js/)
- **AI Processing**: Integration with OpenAI and Gemini API
- **State Management**: RxJS BehaviorSubjects

## Project Structure
```text
src/app/
├── core/                    # Core singleton services and models
│   ├── models/             # Shared data models (Document, Chat, Settings)
│   └── services/           # Core infrastructure (Storage, File, Settings, AI)
├── features/               # Feature-specific modules
│   ├── documents/         # Document & Card management
│   │   ├── pages/         # List, Grid, Upload, Cards, Details
│   │   └── services/      # DocumentService, PdfService
│   ├── chat/              # AI chat interface
│   │   ├── components/    # Modals, Chat Bubbles
│   │   └── services/      # LlmService, ChatHistoryService, ContextService
│   ├── home/              # Dashboard/Home view
│   └── settings/          # App settings and configuration
└── shared/                # Shared UI components and utilities
```

## Core & Feature Services

### Core Services
- **StorageService**: Low-level SQLite database operations, migrations, and settings persistence.
- **FileService**: Native filesystem operations for PDF and Image storage.
- **SettingsService**: High-level app configuration management.
- **AIService**: Base AI communication layer for OpenAI and Gemini.

### Feature Services
- **DocumentService**: (Documents) Logic for CRUD operations on documents and cards.
- **PdfService**: (Documents) PDF text extraction and thumbnail generation via PDF.js.
- **LlmService**: (Chat) Conversational AI logic with context handling and citations.
- **ChatHistoryService**: (Chat) Manages persistence and retrieval of chat sessions/messages.
- **ContextService**: (Chat) Manages the sets of documents attached as context for chat queries.
- **LanguageService**: (Core) Future service to handle application localization (English/Portuguese).

## Development Principles

### 1. Internationalization (i18n)
All user-facing strings must be localized. Hardcoded strings in templates and components should be avoided in favor of `@ngx-translate`. Current priority:
- **English (EN)**: Default locale.
- **Portuguese (PT-BR)**: Brazilian Portuguese support.

### 2. Neo-Glass Design System
Maintain the "Neo-Glass" aesthetic across all new components, prioritizing glassmorphism, translucency, and high-quality dark mode tokens.

### 4. Modular & Storybook-Driven Development
To maintain a scalable and high-quality UI, follow these rules:
- **Component Isolation**: Avoid large, monolithic HTML files. Break down complex views into small, reusable components in `src/app/shared/components/`.
- **Storybook First**: Every new UI component must have a corresponding `.stories.ts` file. This ensures edge cases are tested visually and provides live documentation of the design system.
- **Redundancy Reduction**: Always look for patterns (e.g., headers, cards, pills) and refactor them into shared components rather than duplicating logic/styles.
- **Mocking Translation**: Ensure stories include a mock for `TranslateService` to prevent rendering failures.

