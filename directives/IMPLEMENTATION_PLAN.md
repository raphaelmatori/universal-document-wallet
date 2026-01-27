# Project Implementation Plan

This document tracks the technical implementation of features and changes in the project. It serves as a source of truth for the current state of development and provides context for AI agents working on the codebase.

## 📋 Instructions for AI Agents
1. **Plan First**: Before starting any non-trivial task, add a new section to this file describing the goal and the proposed changes.
2. **Task Breakdown**: Use a checklist to break down the work.
3. **Status Tracking**:
   - `[ ]` for pending tasks.
   - `[/]` for tasks currently in progress.
   - `[x]` for completed tasks.
4. **Context**: Ensure all design decisions or discoveries are documented here to help future agents understand the rationale.
5. **Approval**: Always wait for user approval on the plan before proceeding to execution.

---

## Current Task: Logo Background Removal

**Goal**: Replace the logo with a white background with a high-quality transparent version for better compatibility with dark/light themes.

### Proposed Changes

#### Assets
- [x] Generate and save `src/assets/udw_logo_transparent.png`. <!-- id: 1 -->

#### UI & Branding
- [x] Update [app.component.html](file:///Users/raphaelM1/Documents/raphael/universal-document-wallet/src/app/app.component.html) to use the transparent logo. <!-- id: 2 -->
- [x] Update [index.html](file:///Users/raphaelM1/Documents/raphael/universal-document-wallet/src/index.html) to use the transparent logo for the favicon. <!-- id: 3 -->

### Status
- Status: [x] Finished
- Started: 2026-01-21
- Completed: 2026-01-21

---

## Next Feature: UI Cleanup & Enhancements

**Goal**: Simplify the navigation by removing unnecessary elements and adding a dedicated section for loyalty cards/tickets.

### Status
- Status: [x] Finished
- Started: 2026-01-21
- Completed: 2026-01-21

### Proposed Changes

#### Navigation
- [x] Remove the Burger button and Side Menu from `app.component.html`. <!-- id: 4 -->
- [x] Add a new "Cards" section to the bottom navigation bar. <!-- id: 5 -->

#### Features
- [x] **Cards Gallery**: Implement a screen to list documents categorized as 'card'. <!-- id: 6 -->
- [x] **Card Fullscreen View**: When a card is clicked, display the image in full screen with maximum screen brightness. <!-- id: 7 -->

---

## Current Task: Cards & Documents Strict Separation

**Goal**: Establish a clear distinction between general documents and cards/tickets. Cards should have their own sub-categories and must be excluded from the general document list.

### Proposed Changes

#### Core / Models
- [x] Update `document.model.ts` to include `DocumentType` enum (`DOCUMENT`, `CARD`). <!-- id: 17 -->
- [x] Update `Document` interface to include the new `type` field. <!-- id: 18 -->
- [x] Implement `CardCategory` enum for specific card types (Loyalty, Ticket, ID, Other). <!-- id: 19 -->

#### Core / Services
- [x] Update `StorageService` to handle the new `type` field in SQLite. <!-- id: 20 -->
- [x] Update `DocumentService` to default to `DOCUMENT` type and provide type-aware filtering. <!-- id: 21 -->

#### Features / Navigation
- [x] Refactor `DocumentListPage` to exclusively show `DocumentType.DOCUMENT`. <!-- id: 22 -->
- [x] Refactor `CardsPage` to exclusively show `DocumentType.CARD`. <!-- id: 23 -->
- [x] Add sub-category filtering to `CardsPage`. <!-- id: 24 -->

#### Features / Upload
- [x] Update `DocumentUploadPage` to detect requested `DocumentType` from query params. <!-- id: 25 -->
- [x] Dynamically switch category selection based on the `DocumentType`. <!-- id: 26 -->

### Status
- Status: [x] Finished
- Started: 2026-01-21
- Completed: 2026-01-21

---

---

## Feature: Document List Grid View

**Goal**: Implement the grid view layout for the `DocumentListPage` to allow users to switch between list and grid views, showing document thumbnails/icons in a card-based grid.

### Status
- Status: [x] Finished
- Started: 2026-01-22
- Completed: 2026-01-22

### Proposed Changes
- [x] Implement `documents-grid` layout in `document-list.page.html`. <!-- id: 27 -->
- [x] Add conditional rendering logic based on `viewMode`. <!-- id: 28 -->
- [x] Add SCSS styles for the grid view cards, matching the UI reference. <!-- id: 29 -->
- [x] Ensure thumbnails or placeholder icons are displayed correctly in grid mode. <!-- id: 30 -->

---

## Feature: UI & Upload Refinements

**Goal**: Improve UI consistency and allow image uploads for cards while maintaining PDF uploads for documents.

### Status
- Status: [x] Finished
- Started: 2026-01-22
- Completed: 2026-01-22

### Proposed Changes
- [x] Update `DocumentUploadPage` to accept `.jpg, .jpeg, .png` for cards and `.pdf` for documents. <!-- id: 31 -->
- [x] Update "drag and drop" text dynamically based on `documentType`. <!-- id: 32 -->
- [x] Remove the filter icon (`options-outline`) from search bars in `DocumentListPage` and `CardsPage`. <!-- id: 33 -->
- [x] Update `CardsPage` SCSS to make category chips rounded (match `DocumentListPage`). <!-- id: 34 -->
- [x] Add a search bar to `CardsPage`. <!-- id: 35 -->
- [x] Implement search logic in `CardsPage.ts`. <!-- id: 36 -->

---

## Feature: Chat & Card Display Fixes

**Goal**: Fix the AI chat welcome message, resolve card image display issues, and refine the fullscreen card UI.

### Status
- Status: [x] Finished
- Started: 2026-01-23
- Completed: 2026-01-23

### Proposed Changes
- [x] Add a welcome message empty state to `chat.page.html` when `messages` is empty. <!-- id: 37 -->
- [x] Refactor `DocumentService.uploadDocument` to handle image thumbnails more reliably. <!-- id: 38 -->
- [x] Update `CardsPage.html` to use the full `filePath` for the fullscreen view instead of `thumbnailPath`. <!-- id: 39 -->
- [x] Ensure `filePath` and `thumbnailPath` are correctly resolved to URIs in `StorageService`. <!-- id: 40 -->
- [x] Remove labels and footer from the fullscreen card view in `CardsPage.html`. <!-- id: 41 -->

---

## Current Task: Chat & Document Selection Refinements

**Goal**: Modernize the document attachment system in chat, ensuring high reactivity, reliable persistence, and a premium UI.

### Status
- Status: [x] Finished
- Started: 2026-01-23
- Completed: 2026-01-23

### Proposed Changes
- [x] Modernize Document Selector Modal with Neo-Glass theme. <!-- id: 42 -->
- [x] Ensure real-time selection updates in the modal (forced reactivity via CDR). <!-- id: 43 -->
- [x] Persist selected document context to the Chat Session in SQLite. <!-- id: 44 -->
- [x] Implement multi-selection support (modal stays open until 'DONE'). <!-- id: 45 -->
- [x] Propagate selection changes immediately to the background chat UI. <!-- id: 46 -->
- [x] Fix layout: Move attached document chips to footer above input bar. <!-- id: 47 -->
- [x] Fix layout: Prevent attached chips from overlapping chat messages (padding fixes). <!-- id: 48 -->
- [x] Fix layout: Add glass-blur safe area to chat footer. <!-- id: 49 -->
- [x] Add delete button to Chat History entries. <!-- id: 50 -->
- [x] Add "Clear Context" button to quickly remove all attachments. <!-- id: 51 -->
- [x] Implement transient document context (auto-clear after sending message). <!-- id: 52 -->

---

## Current Task: Directives Synchronization

**Goal**: Ensure all markdown files in the `directives/` directory accurately reflect the current project architecture, user flows, and UI design.

### Proposed Changes

#### Documentation Update
- [x] Update `ARCHITECTURE.md` with correct service locations and new `ContextService`. <!-- id: 53 -->
- [x] Update `FLOWS.md` with "Cards Gallery" and refined "AI Chat" (transient context). <!-- id: 54 -->
- [x] Update `UI.md` with "Neo-Glass" theme and "Cards Gallery" view documentation. <!-- id: 55 -->

### Status
- Status: [x] Finished
- Started: 2026-01-23
- Completed: 2026-01-23

---

## Current Task: Dark Mode Support

**Goal**: Implement a robust theme management system that supports Light, Dark, and System modes with persistence and a premium UI aesthetic.

### Proposed Changes

#### Core / Services
- [x] Create `ThemeService` to manage theme state, persistence, and DOM class application. <!-- id: 56 -->
- [x] Update `SettingsService` to include theme-related logic. <!-- id: 57 -->

#### Styling
- [x] Update `variables.scss` with refined Dark Mode color tokens (Deep Slate, Glass dark). <!-- id: 58 -->
- [x] Implement `.dark` class overrides for global components and glass effects. <!-- id: 59 -->

#### UI / Settings
- [x] Add theme selection UI (Light/Dark/System) to `SettingsPage`. <!-- id: 60 -->
- [x] Ensure smooth transitions between themes. <!-- id: 61 -->

#### Lifecycle
- [x] Initialize theme system in `AppComponent` on startup. <!-- id: 62 -->

### Status
- Status: [x] Finished
- Started: 2026-01-23
- Completed: 2026-01-23

---

## Current Task: i18n Integration

**Goal**: Implement a robust Internationalization (i18n) system to support multiple languages, starting with English and Brazilian Portuguese.

### Proposed Changes

#### Foundations
- [x] Install and configure `@ngx-translate/core` and `@ngx-translate/http-loader`. <!-- id: 63 -->
- [x] Create initial translation files: `en.json` and `pt-br.json` in `assets/i18n/`. <!-- id: 64 -->

#### Core / Services
- [x] Create `LanguageService` to manage locale state and persistence. <!-- id: 65 -->
- [x] Export all hardcoded string constants to the translation files. <!-- id: 66 -->

#### UI / Settings
- [x] Add language selection UI to `SettingsPage`. <!-- id: 67 -->
- [x] Refactor all templates to use the `translate` pipe or directive. <!-- id: 68 -->

#### AI / Chat
- [x] Update LLM prompts to be language-aware or respect the user's locale. <!-- id: 69 -->

### Status
- Status: [x] Finished
- Started: 2026-01-23
- Completed: 2026-01-23

---

## Upcoming Features
...

### Biometric & PIN Authentication
- [ ] PIN registration and verification system. <!-- id: 13 -->
- [ ] FaceID/Fingerprint integration for mobile devices. <!-- id: 14 -->
- [ ] Mandatory authentication on app launch. <!-- id: 15 -->
- [ ] Browser fallback: only PIN authentication. <!-- id: 16 -->
