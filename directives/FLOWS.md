# User Flows

## 1. Document & Card Upload
1. **Selection**: User clicks "Upload" or the "+" button from any main screen.
2. **Type Selection**: System detects context (Documents vs. Cards) or allows the user to specify.
3. **File Picker**: System opens native file picker (supports PDFs for documents, Images for cards).
4. **Processing**: `FileService` saves the file. For PDFs, `PdfService` extracts text and generates a thumbnail. For images, a thumbnail is created directly.
5. **Metadata**: User confirms/edits category (e.g., Insurance vs. Loyalty Card) and saves.

## 2. Document Search & Categorization
1. **Access**: User navigates to the "Documents" tab.
2. **View Mode**: User toggles between List and Grid (card-based) layouts.
3. **Filtering**: User selects a category chip (e.g., "Health") to filter results.
4. **Search**: User types keywords to find titles or content.
5. **Selection**: User clicks a document to view details or the full PDF.

## 3. Cards Gallery (Loyalty & Tickets)
1. **Access**: User navigates to the "Cards" tab.
2. **Browsing**: User views a dedicated grid of cards/tickets, excluded from the general document list.
3. **Filtering**: User filters by card-specific categories (Loyalty, Ticket, ID).
4. **Full Screen**: User clicks a card to view it in full screen with forced maximum brightness (for easy scanning).

## 4. AI Chat Interaction
1. **Initialization**: User navigates to the "Chat" tab or a document-specific chat.
2. **Context Selection**: User opens the Document Selector (Neo-Glass modal) to attach one or more documents.
3. **Query**: User types a question. The UI shows attached document chips.
4. **Processing**: `LlmService` uses the `ContextService` to feed document content to the AI.
5. **Transient Context**: After sending, attached context is cleared to keep the conversation fresh, while session history is persisted.

## 5. App Configuration
1. **Settings**: User navigates to the "Settings" page.
2. **Setup**: User configures LLM providers (OpenAI/Gemini) and API keys.
3. **Maintenance**: User can clear database or reset the app.
4. **Appearance & Security**: (Planned) Toggle Dark Mode and enable Biometric/PIN login.
