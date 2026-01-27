# UI Documentation

The application features a modern, premium design with a focus on usability and clarity.

## Design System
- **Typography**: [Inter](https://fonts.google.com/specimen/Inter) font family for a clean, professional look.
- **Color Palette**: Custom Indigo/Purple primary colors with subtle gradients.
- **Glassmorphism**: Extensive use of "Neo-Glass" (blurred, translucent overlays) for modals and footers.
- **Animations**: Smooth transitions between pages and interactive micro-animations for buttons and cards.
- **Dark Mode**: (In Progress) Planned support with a sleek, high-contrast dark theme.
- **Component Library**: Managed via **Storybook**. Check `src/app/shared/components/` for reusable elements like:
    - `app-glass-card`: Base container for glass effects.
    - `app-page-header`: Standardized app head with action slots.
    - `app-category-pill`: Interactive filter chips.
    - `app-document-card`: Flexible display for files (List/Grid).
    - `app-empty-state`: Visual feedback for no results.

## Main Views

### 1. Dashboard
- **Quick Links**: Easy access to upload, search, and frequently used documents.
- **Recent Documents**: Horizontally scrolling list of the most recently added items.
- **Status Cards**: Visual counts of documents and cards stored.

### 2. Document List
- **Grid/List View**: Toggle between a dense list and a visual card-based grid.
- **Filtering**: Category-specific chips (Insurance, Contract, ID, Health, etc.).
- **Search**: Real-time refined search.

### 3. Cards Gallery
- **Visual Grid**: Specialized view for loyalty cards, tickets, and IDs using thumbnails.
- **Category Sliders**: Quick filtering for "Loyalty", "Tickets", "ID", and "Other".
- **Fullscreen Preview**: High-brightness view of card images for barcode/QR scanning.

### 4. AI Chat
- **Neo-Glass Modal**: Document selector with real-time feedback and blurring backgrounds.
- **Context Chips**: Interactive chips above the input bar showing currently attached documents.
- **Conversational Interface**: Premium message bubbles and AI typing indicators.
- **Session History**: Modal-based chat history with deletion and switching capabilities.

### 5. Settings
- **LLM Configuration**: Provider selection and secure API key management.
- **Maintenance**: Utilities for database management and app reset.
- **Appearance & Security**: (Planned) Theme toggles and biometric setup.
