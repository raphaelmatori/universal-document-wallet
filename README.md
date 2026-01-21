# UDW - Universal Document Wallet (WIP)

**UDW** is a secure, intelligent **Universal Document Wallet** built with Ionic + Angular. It serves as a centralized hub for all your important (and often boring) life documents—insurances, contracts, employment agreements, and more—making them instantly accessible and queryable via AI.

## 💡 The Vision

We all have documents that are a chore to read or locate when needed. **UDW** fixes this:
- **Fetch Data Instantly**: Give your "boring" PDFs directly as context to an AI agent to extract specific data (e.g., "What is my insurance renewal date?" or "What are my contract termination clauses?").
- **Centralized Access**: Beyond PDFs, the app will evolve to store **loyalty cards, tickets, and other images**, providing a single, easily accessible vault for your entire "paperwork" life.


## 📱 Features

- **Document Management**: Upload, store, and organize PDF documents
- **Smart Categorization**: Automatic document categorization and tagging
- **Advanced Search**: Search and filter documents by title, category, tags, and date
- **AI Chat Interface**: Chat with AI using your documents as context
- **Multi-Provider LLM Support**: OpenAI, Azure, Anthropic, and Google AI
- **Secure Storage**: Local SQLite database with optional cloud sync
- **Modern UI**: Beautiful, responsive interface with dark mode support
- **Detailed Documentation**: Comprehensive guides for [Architecture](file:///Users/raphaelM1/Documents/raphael/universal-document-wallet/context/ARCHITECTURE.md), [UI Design](file:///Users/raphaelM1/Documents/raphael/universal-document-wallet/context/UI.md), [User Flows](file:///Users/raphaelM1/Documents/raphael/universal-document-wallet/context/FLOWS.md), and [Project Roadmap](file:///Users/raphaelM1/Documents/raphael/universal-document-wallet/context/ROADMAP.md).

## 🏗️ Architecture

### Tech Stack
- **Framework**: Ionic 7 + Angular
- **Database**: SQLite (via @capacitor-community/sqlite)
- **Storage**: Capacitor Filesystem + Preferences
- **PDF Processing**: PDF.js
- **State Management**: RxJS BehaviorSubjects

### Project Structure
```
src/app/
├── core/                    # Core services and models
│   ├── models/             # Data models (Document, Chat, Settings, User)
│   └── services/           # Core services (Storage, File, Settings)
├── features/               # Feature modules
│   ├── documents/         # Document management
│   ├── chat/              # AI chat interface
│   ├── home/              # Dashboard
│   └── settings/          # App settings
└── shared/                # Shared components and utilities
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Ionic CLI: `npm install -g @ionic/cli`
- For iOS: Xcode 14+
- For Android: Android Studio

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run in browser**:
   ```bash
   ionic serve
   ```

3. **Run on iOS**:
   ```bash
   ionic capacitor add ios
   ionic capacitor sync
   ionic capacitor open ios
   ```

4. **Run on Android**:
   ```bash
   ionic capacitor add android
   ionic capacitor sync
   ionic capacitor open android
   ```

## ⚙️ Configuration

### LLM API Setup

The app supports multiple LLM providers. Configure your API key in the Settings page:

1. Navigate to Settings
2. Select your LLM provider (OpenAI, Azure, Anthropic, or Google)
3. Enter your API key
4. Choose your preferred model

### Supported Models
- **OpenAI**: GPT-4, GPT-3.5-turbo
- **Azure OpenAI**: Custom deployments
- **Anthropic**: Claude 3 (Opus, Sonnet, Haiku)
- **Google AI**: Gemini Pro

## 🔧 Development

### Key Services

- **StorageService**: SQLite database operations
- **FileService**: PDF file management
- **PdfService**: PDF text extraction and thumbnail generation
- **DocumentService**: Document CRUD operations
- **LlmService**: AI chat integration
- **ContextService**: Document context preparation for AI
- **ChatHistoryService**: Chat message persistence
- **SettingsService**: App configuration management

### Running Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run e2e
```

### Building for Production

```bash
# Build web assets
ionic build --prod

# Sync with native projects
ionic capacitor sync

# Build for iOS
ionic capacitor build ios

# Build for Android
ionic capacitor build android
```

## 🎨 UI Theme

The app features a modern, premium design with:
- Custom Indigo/Purple color palette
- Inter font family (Google Fonts)
- Smooth animations and transitions
- Dark mode support
- Responsive layouts for all screen sizes

## 🔐 Security & Privacy

- Local-first architecture (offline-capable)
- Encrypted API key storage
- Optional biometric authentication
- No data sent to external servers (except LLM API calls)
- Complete data export and deletion

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ using Ionic + Angular**
