# Adaptive Learning Platform

## Overview

This is an adaptive learning platform that creates personalized, multi-lesson learning experiences from either text prompts or PDF documents. The system uses AI to analyze content and automatically generate structured curricula with 2-4 progressive lessons, each with its own interactive learning session, quizzes, and flashcards.

**Recent Updates (Nov 2025):**
- **User-Provided API Keys:** First-time setup modal prompts users for their own Gemini API key with comprehensive guide on obtaining it from Google AI Studio
- Added animated, card-based flashcard system with 3D flip animations
- Implemented floating card deck overlay with realistic playing card dimensions (3.5:2.5 ratio)
- Enhanced visual energy across all pages with animated gradient backgrounds
- Added engaging micro-interactions and hover effects throughout the platform

**Core Learning Flow:**
1. Student enters a topic OR uploads a PDF document
2. AI analyzes the content and creates a "Collection" with 2-4 sequential lessons
3. Student views the Collection page showing all lessons with progress tracking
4. Student starts first lesson (subsequent lessons locked until previous completed)
5. Each lesson includes:
   - Explainer Agent (AI chat) for interactive Q&A
   - Optional AI-generated visualization
   - Customized quiz based on lesson content
   - Quiz Review Mode with detailed feedback
   - AI-generated flashcards for spaced repetition
6. Completing a lesson unlocks the next lesson in the sequence
7. System tracks progress across all lessons and collections

**Key Design Philosophy:** 
- **Collection-First Flow:** All learning happens through collections, whether created from topics or PDFs
- **Sequential Unlocking:** Enforces progressive learning by requiring lesson completion before advancing
- **Dual Content Pipeline:** Supports both text prompts and PDF uploads through a unified architecture
- **Conversational Learning:** Each lesson starts with the Explainer Agent, with visualizations as optional enhancements

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript, using Vite as the build tool and development server.

**UI Component System:** shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling. The design follows a "New York" style variant with custom theming that supports both light and dark modes.

**Theme System:** 
- Dark/Light mode toggle available on all pages via ThemeToggle component
- Theme preference persists in localStorage and survives page refreshes
- Defaults to light mode on first visit (user can manually switch to dark mode)
- Centralized theme management via ThemeProvider React context
- Smooth transitions between themes with CSS variables

**Mobile Optimization:**
- Fully responsive layouts using Tailwind's mobile-first breakpoints (sm:640px, md:768px, lg:1024px)
- Touch-friendly interface with appropriately sized buttons and inputs
- Optimized typography scaling: smaller on mobile (text-lg), larger on desktop (sm:text-2xl)
- Adaptive spacing: tighter on mobile (px-4, space-y-6), more spacious on desktop (sm:px-6, sm:space-y-8)
- Flexible layouts: vertical stacking on mobile (flex-col), horizontal on desktop (sm:flex-row)
- Full-width buttons on mobile for better touch targets, auto-width on desktop

**Routing:** Wouter for lightweight client-side routing. Key routes include:
- `/` - TopicInput page with tabs for topic entry or PDF upload
- `/collections/:id` - CollectionView page showing lessons and progress
- `/learning` - LearningScreen (Full-screen ChatGPT-style chat interface)
- `/quiz` - Quiz interface
- `/results` - Quiz results with Review Mode

**Learning Flow Navigation:**
1. Home page → Enter topic OR upload PDF → Collection created
2. Collection view → Click "Start" on lesson → Learning screen (full-screen chat)
3. Learning screen features:
   - ChatGPT/Perplexity-style full-screen chat interface
   - User messages appear on right with primary background
   - AI responses on left with avatar and full-width markdown rendering
   - Visualizations appear as floating card messages within the chat
   - Fixed input bar at bottom with quick action buttons
4. Learning → Quiz → Results → Flashcards
5. Back to Collection view → Next lesson unlocked if previous completed

**Collection Architecture:**
- Each topic/PDF creates a Collection containing 2-4 progressive lessons
- Collections are created once and reusable
- Lessons follow a sequential structure with locked/unlocked states
- Progress tracked per user per lesson via LessonProgress table

**Quiz Review Mode:** After quiz completion, the Results screen displays a comprehensive review showing:
- All questions with their complete option sets
- Visual highlighting: Green backgrounds for correct answers, red for user's incorrect choices
- AI-generated explanations for every question to reinforce learning
- Interactive icons (checkmarks/X marks) for quick visual feedback
- Scrollable layout supporting detailed review of all questions

**State Management:**
- TanStack Query (React Query) for server state management and caching
- React Context for session management (current learning session, user ID, topic, learning mode)
- Local component state with React hooks

**Design System:**
- Typography: Inter for UI/body, Lexend for headings, JetBrains Mono for code
- Spacing uses Tailwind's utility classes (units of 2, 4, 6, 8, 12, 16, 20)
- Custom color system with HSL values for theme consistency
- Material Design-inspired with engagement mechanics from educational platforms

### Backend Architecture

**Framework:** Express.js with TypeScript running on Node.js.

**API Structure:** RESTful endpoints organized by resource:
- `/api/collections` - Collection creation from topics or PDFs, retrieval with progress
  - `POST /api/collections` - Creates collection with AI-generated lessons (supports JSON topic or multipart PDF upload)
  - `GET /api/collections/:id` - Retrieves collection with lessons and user progress
  - `GET /api/users/:userId/collections` - Lists all collections for a user
- `/api/lessons/:lessonId/*` - Lesson lifecycle management
  - `POST /api/lessons/:lessonId/start` - Creates session and starts a lesson
  - `PUT /api/lessons/:lessonId/complete` - Marks lesson complete and unlocks next
- `/api/sessions/*` - Learning session management (chat, time tracking, interactions)
- `/api/quizzes/*` - Quiz generation and submission
- `/api/profiles/*` - Student profile and progress tracking

**Key Design Decisions:**
- Collection-first architecture: Topics/PDFs generate multi-lesson collections upfront
- Session model: Each lesson attempt creates a session for tracking time and interactions
- Sequential unlocking: Lessons unlock progressively as previous lessons are completed
- PDF processing: Multer handles file uploads, pdf-parse extracts text, AI generates structured lessons
- Progress tracking: LessonProgress table tracks status (not_started, in_progress, completed) per user per lesson

### Database Layer

**ORM:** Drizzle ORM for type-safe database operations.

**Database:** PostgreSQL (via Neon serverless for connection pooling).

**Schema Design:**

**Users Table:**
- Basic authentication with username/password
- UUID primary keys

**Collections Table:**
- Stores learning collections created from topics or PDFs
- Fields: id (UUID), title, description, userId, sourceType ('topic'|'pdf'), sourceContent (text), totalLessons, difficulty, estimatedDuration
- Links to User via userId

**Lessons Table:**
- Individual lessons within a collection
- Fields: id (UUID), collectionId, lessonNumber (1-4), title, content (JSONB), objectives (array), estimatedDuration, difficulty, prerequisites (array)
- Links to Collection via collectionId
- Sequential ordering via lessonNumber

**LessonProgress Table:**
- Tracks user progress through lessons
- Fields: id (UUID), userId, lessonId, collectionId, status ('not_started'|'in_progress'|'completed'), currentSessionId, completedAt
- Links to User, Lesson, and Collection
- One record per user per lesson

**Learning Sessions Table:**
- Tracks individual lesson attempt sessions
- Foreign keys to users, lessons, and collections
- Stores learningMode (visual/explainer), timeSpent, interactionLogs (JSONB)
- Status field for tracking completion
- Links to LessonProgress via currentSessionId

**Quizzes Table:**
- Generated per session
- Stores questions array as JSONB
- Links to session via sessionId

**Quiz Attempts Table:**
- Records student answers and performance
- Stores answers (JSONB), score, masteryLevel
- Links to both quiz and session

**Flashcards Table:**
- Auto-generated flashcards per session
- Stores items array as JSONB

**Student Profiles Table:**
- Aggregated learning analytics
- Tracks overallMastery, topicsCompleted, weakAreas (JSONB)
- Links to user via userId

**Rationale:** JSONB fields for flexible nested data (interaction logs, quiz questions, flashcards) while maintaining relational integrity for core entities. This allows rich analytics without schema migrations for every new interaction type.

### AI Integration

**Provider:** Google Gemini AI (via @google/genai package).

**Model:** gemini-2.5-flash for quiz and flashcard generation.

**AI Functions:**

1. **chatWithAI()**: Powers the Explainer Agent - interactive Q&A chat tutor
   - Uses Gemini 2.5 Flash for fast conversational responses
   - Maintains full conversation history for context-aware responses
   - Adapts explanations based on student questions and understanding level

2. **generateVisualization()**: Creates interactive algorithm visualizations (optional, on-demand)
   - Uses Gemini 2.5 Pro for complex code generation
   - Generates self-contained HTML/CSS/JavaScript visualization code
   - Returns executable code with instructions for interaction
   - Cached per session to avoid redundant API calls

3. **generateQuiz()**: Creates multiple-choice questions tailored to the topic
   - Adapts question difficulty based on chat interaction history
   - Returns structured JSON with questions, options, correct answers, explanations

4. **generateFlashcards()**: Creates spaced repetition flashcards
   - Focuses on key concepts, time complexity, common misconceptions
   - Returns question/answer pairs

5. **calculateMasteryLevel()**: Analyzes quiz performance to determine mastery
   - Returns classification (excellent/good/needs-work) and recommendations

**Configuration:** Structured outputs using JSON schema to ensure consistent response format. System instructions guide the AI to create educational content appropriate for the learning phase.

## External Dependencies

### Third-Party Services

**Google Gemini AI API:**
- Purpose: Generate personalized quizzes and flashcards
- Integration: REST API via @google/genai SDK
- Authentication: User-provided API key (Developer API, not Vertex AI)
- **First-Time Setup:** Users are prompted for their own Gemini API key on first visit
- **API Key Storage:** Keys are stored in browser localStorage only, forwarded to Gemini through backend, never persisted server-side
- **Setup Guide:** Interactive modal provides step-by-step instructions on obtaining free API key from Google AI Studio

**Neon Database:**
- Purpose: Serverless PostgreSQL hosting
- Integration: Connection pooling via @neondatabase/serverless
- Provides DATABASE_URL environment variable

### Key NPM Packages

**UI & Styling:**
- @radix-ui/* - Headless UI component primitives
- tailwindcss - Utility-first CSS framework
- class-variance-authority - Type-safe variant styling
- lucide-react - Icon library

**Data & State:**
- @tanstack/react-query - Server state management
- drizzle-orm - Type-safe database ORM
- drizzle-zod - Schema validation
- zod - Runtime type validation

**Routing & Forms:**
- wouter - Lightweight client-side routing
- react-hook-form - Form state management
- @hookform/resolvers - Form validation

**Development:**
- vite - Fast build tool and dev server
- tsx - TypeScript execution for Node.js
- esbuild - JavaScript bundler for production builds

### Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string (provided by Neon)
- `GEMINI_API_KEY` - (Optional) Fallback Google Gemini AI API key for development
- `NODE_ENV` - Environment (development/production)

**Note:** The application now uses user-provided API keys instead of server-side environment variables. The `GEMINI_API_KEY` environment variable is optional and only used as a fallback during development.