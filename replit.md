# Adaptive Learning Platform

## Overview

This is an adaptive learning platform designed to teach algorithms and data structures through interactive experiences. Students can learn topics like Bubble Sort, Binary Search, and other CS fundamentals using either visual animations or text-based explanations. The system automatically generates AI-powered quizzes and flashcards based on each learning session, tracking student progress and providing personalized recommendations.

**Core Learning Flow:**
1. Student selects a topic to learn
2. Student chooses between Visual Agent (interactive animations) or Explainer Agent (structured text explanations)
3. System tracks engagement and learning behavior
4. AI automatically generates a customized quiz
5. System creates flashcards for spaced repetition
6. Student receives mastery scoring and personalized recommendations

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript, using Vite as the build tool and development server.

**UI Component System:** shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling. The design follows a "New York" style variant with custom theming that supports both light and dark modes.

**Routing:** Wouter for lightweight client-side routing. Key routes include:
- Topic input (root page) → Mode selection → Learning screen → Quiz → Results → Flashcards
- Alternative navigation: Dashboard → Browse topics → Learn → Quiz

**Note:** The landing page has been removed to reduce friction. Users land directly on the topic input page to begin their learning journey immediately.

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

1. **generateQuiz()**: Creates multiple-choice questions tailored to the topic and learning mode
   - Adapts question difficulty based on whether student used visual or text learning
   - Returns structured JSON with questions, options, correct answers, explanations

2. **generateFlashcards()**: Creates spaced repetition flashcards
   - Focuses on key concepts, time complexity, common misconceptions
   - Returns question/answer pairs

3. **calculateMasteryLevel()**: Analyzes quiz performance to determine mastery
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

**Development:**
- vite - Fast build tool and dev server
- tsx - TypeScript execution for Node.js
- esbuild - JavaScript bundler for production builds

### Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string (provided by Neon)
- `GEMINI_API_KEY` - Google Gemini AI API key
- `NODE_ENV` - Environment (development/production)