# Adaptive Learning Platform

## Overview

This is an adaptive learning platform designed to teach any subject through interactive AI-powered experiences. Students can learn any topic (from computer science to history, biology to mathematics) using conversational AI explanations and optional interactive visualizations. The system automatically generates AI-powered quizzes and flashcards based on each learning session, tracking student progress and providing personalized recommendations.

**Core Learning Flow:**
1. Student enters a topic to learn on the main page
2. **OPTIONAL:** Student can upload a PDF document (textbook, notes, study materials) before starting the session
3. Student clicks "Start Learning" to begin the session
4. Explainer Agent (AI chat) starts immediately - student asks questions and gets interactive explanations
5. If a PDF was uploaded, student can ask AI questions specifically about the document content
6. Optionally, student can view an AI-generated interactive visualization of the topic
7. System tracks engagement and learning behavior
8. AI automatically generates a customized quiz based on the learning session
9. After quiz completion, **Quiz Review Mode** displays detailed feedback:
   - Shows all questions with visual highlighting
   - Correct answers highlighted in green with checkmark icons
   - User's incorrect answers highlighted in red with X icons
   - Displays AI-generated explanations for every question
   - Helps students understand mistakes and reinforce learning
10. After review, student chooses to either review AI-generated flashcards or return to dashboard
11. System tracks mastery scoring and provides personalized recommendations

**Key Design Philosophy:** 
- Start with conversational learning (Explainer Agent) first, then optionally enhance with visual learning
- PDF upload happens on the main topic input page (before session starts) for better UX
- This reduces decision friction and ensures all students get text-based explanations, with visualizations and documents available as supplementary learning tools

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript, using Vite as the build tool and development server.

**UI Component System:** shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling. The design follows a "New York" style variant with custom theming that supports both light and dark modes.

**Theme System:** 
- Dark/Light mode toggle available on all pages via ThemeToggle component
- Theme preference persists in localStorage and survives page refreshes
- System preference detection on first visit (prefers-color-scheme)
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
- Topic input (root page, with optional PDF upload) → Learning screen (Explainer chat) → Optional visualization → Quiz → Results (with Quiz Review Mode) → User choice: Flashcards OR Dashboard
- Alternative navigation: Dashboard → Browse topics → Learn → Quiz

**Note:** The landing page and mode selection have been removed to reduce friction. Users land directly on topic input, where they can optionally upload a PDF before starting. Learning always starts with the Explainer Agent (AI chat). Visualizations are optional and generated on-demand when the student clicks "View Visualization".

**PDF Upload Flow:**
- PDF upload UI is located on the main topic input page (TopicInput component)
- Upload happens BEFORE the learning session starts for better UX
- When user clicks "Start Learning", the system:
  1. Creates the session in the database
  2. If a PDF was selected, uploads it to the newly created session
  3. Navigates to the learning screen
- The learning screen (LearningScreen component) displays only the chat interface - no PDF upload UI
- PDF context (if uploaded) is automatically included in AI chat responses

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
- `/api/sessions/*` - Learning session management (start, update, track interactions)
- `/api/quizzes/*` - Quiz generation and submission
- `/api/profiles/*` - Student profile and progress tracking
- `/api/topics/*` - Topic browsing and retrieval

**Key Design Decisions:**
- Session-based learning tracking: Each learning session has a unique ID and tracks time spent, interaction logs, and completion status
- Interaction logging: System captures user engagement patterns (pauses, replays, scrolling) to inform adaptive recommendations
- Quiz generation happens server-side after learning phase completes
- Flashcard generation is also server-side and automatic

### Database Layer

**ORM:** Drizzle ORM for type-safe database operations.

**Database:** PostgreSQL (via Neon serverless for connection pooling).

**Schema Design:**

**Users Table:**
- Basic authentication with username/password
- UUID primary keys

**Topics Table:**
- Pre-defined learning topics with difficulty levels and estimated duration
- Fields: title, description, difficulty, estimatedDuration

**Learning Sessions Table:**
- Tracks individual learning sessions
- Foreign keys to users and topics
- Stores learningMode (visual/explainer), timeSpent, interactionLogs (JSONB)
- **NEW:** uploadedDocument (JSONB) field stores PDF metadata and extracted text content
- Status field for tracking completion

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
   - **NEW:** Accepts optional PDF document context to answer questions about uploaded study materials
   - Includes up to 50,000 characters of PDF text in system prompt when document is uploaded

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
- Authentication: API key (Developer API, not Vertex AI)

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

**File Processing:**
- pdf-parse - PDF text extraction for document learning
- multer - File upload handling for PDF attachments

**Development:**
- vite - Fast build tool and dev server
- tsx - TypeScript execution for Node.js
- esbuild - JavaScript bundler for production builds

### Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string (provided by Neon)
- `GEMINI_API_KEY` - Google Gemini AI API key
- `NODE_ENV` - Environment (development/production)