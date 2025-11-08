# Design Guidelines: Adaptive Learning Platform

## Design Approach

**Hybrid System-Reference Approach**: Foundation in Material Design for educational clarity and interaction patterns, with creative inspiration from Duolingo's engagement mechanics and Khan Academy's content presentation.

**Core Philosophy**: Create a focused learning environment that balances visual engagement with cognitive clarity. Every design element should either teach, guide, or motivate—nothing purely decorative.

---

## Typography System

**Primary Font**: Inter (Google Fonts) for UI elements and body text
**Accent Font**: Lexend (Google Fonts) for headings and learning content

**Hierarchy**:
- Hero/Page Titles: text-4xl to text-5xl, font-bold
- Section Headings: text-2xl to text-3xl, font-semibold
- Card Titles: text-lg to text-xl, font-semibold
- Body Text: text-base, font-normal, leading-relaxed
- Captions/Labels: text-sm, font-medium
- Code/Pseudocode: JetBrains Mono, text-sm

---

## Layout & Spacing System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20
- Component padding: p-6 or p-8
- Section spacing: space-y-8 or space-y-12
- Card gaps: gap-6
- Micro-spacing: space-y-2 or space-y-4

**Grid Structure**:
- Dashboard: 12-column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Learning Area: 2-column split (70/30) - main content + sidebar
- Quiz Interface: Single column max-w-3xl centered
- Topic Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4

**Container Widths**:
- Dashboard/Browse: max-w-7xl
- Learning Content: max-w-4xl
- Quiz/Test: max-w-2xl

---

## Core Component Library

### Navigation
**Top App Bar**: Fixed header with logo, search bar, progress indicator (circular), profile avatar
- Height: h-16
- Shadow: shadow-sm
- Search: Prominent centered search with icon (Heroicons magnifying-glass)

**Sidebar Navigation** (Dashboard):
- Width: w-64
- Icons from Heroicons (academic-cap, chart-bar, bookmark, calendar)
- Active state: Subtle background treatment, font-semibold

### Learning Mode Selection
**Mode Cards** (Visual vs Explainer):
- Large clickable cards (min-h-48)
- Icon at top (Heroicons: play-circle for Visual, document-text for Explainer)
- Title + description
- Hover: Subtle lift effect (transform translate-y-1)

### Interactive Visual Canvas
**Animation Container**:
- Bordered frame with rounded-2xl
- min-h-96 for algorithm visualizations
- Control bar below: Play/Pause, Speed slider, Reset (Heroicons controls)
- Step counter and current operation label

### Explainer Content
**Structured Explanation Layout**:
- Section tabs: Intuition → Steps → Pseudocode → Complexity
- Code blocks: Syntax highlighted, rounded-lg background
- Numbered steps with connecting lines (visual flow)
- Callout boxes for key insights (border-l-4 accent treatment)

### Quiz Interface
**Question Cards**:
- Single question per screen, centered
- Question text: text-xl, mb-6
- Multiple choice: Radio buttons with full-width labels, rounded-lg borders
- Progress: Step indicator at top (1 of 5)
- Navigation: Fixed bottom bar with Skip/Submit buttons

### Flashcard Component
**Card Design**:
- Flip animation on click
- Front: Question/term, centered, text-lg
- Back: Answer/definition with supporting details
- Swipe indicators: Left (needs review) / Right (got it)
- Dimensions: aspect-video, max-w-lg

### Progress Tracking
**Dashboard Widgets**:
- Mastery Score Circle: Large circular progress (stroke-width-8)
- Recent Topics List: Cards with icon, title, score badge
- Streak Calendar: Grid showing daily activity
- Next Review: Timeline component with upcoming flashcards

### Performance Feedback
**Results Screen**:
- Large score display: text-6xl, centered
- Performance breakdown: Horizontal bar charts
- Recommendation card: Next steps based on mastery level
- Retry/Continue buttons: Prominent CTAs

---

## Interaction Patterns

### Animations (Strategic Use Only)
**Learning Animations**: Smooth, educational purpose
- Algorithm visualization: Step-by-step with pause between states
- Card flips: rotate-y transition
- Progress fills: Smooth number counting

**UI Feedback**: Minimal, purposeful
- Button clicks: Subtle scale (scale-95)
- Card hovers: Gentle lift (shadow-md)
- Success states: Checkmark fade-in
- Loading: Spinner for content generation

**Navigation**: Instant, no page transitions

### Micro-interactions
- Quiz answer selection: Immediate visual feedback (border change)
- Flashcard swipe: Gesture-based with visual indicators
- Topic completion: Checkmark animation
- Mastery level up: Brief celebration (confetti effect, used sparingly)

---

## Accessibility & Focus States

- All interactive elements: Visible focus rings (ring-2 ring-offset-2)
- Form inputs: Clear labels above fields, helper text below
- Contrast: Ensure all text meets WCAG AA standards
- Keyboard navigation: Full support with logical tab order
- Screen reader: Descriptive ARIA labels on all icons and controls

---

## Images

**Hero Section**: Yes - Large hero on landing page
- Subject: Students engaged with interactive learning on devices
- Style: Modern, diverse, bright educational environment
- Placement: Full-width hero, h-96 on desktop
- Overlay: Semi-transparent gradient for text readability
- CTA buttons: Blurred background treatment

**Dashboard**: No hero image
**Learning Screens**: No images (focus on content/animations)
**About/Marketing Pages**: Include lifestyle images showing platform in use

---

## Page-Specific Layouts

### Landing Page
1. Hero: Large image, headline "Adaptive Learning That Evolves With You", CTA buttons (blurred backgrounds)
2. Features Grid: 3 columns - Visual Learning, AI-Powered Quizzes, Spaced Repetition (icons from Heroicons)
3. How It Works: 4-step timeline with illustrations
4. Social Proof: Student testimonial cards (2 columns)
5. Final CTA: Strong call to action section
6. Footer: Links, social icons, newsletter signup

### Dashboard
- 3-column grid: Continue Learning, Upcoming Reviews, Performance Stats
- Topic recommendations below
- Recent activity timeline

### Topic Learning Page
- 2-column: Main content area (Visual or Explainer) + Sidebar (outline, notes, bookmarks)
- Sticky sidebar on desktop
- Stacked on mobile

### Quiz Interface
- Full-screen single question focus
- Fixed progress bar at top
- Fixed action buttons at bottom
- Clean, distraction-free

---

**Icon Library**: Heroicons (via CDN)
**Font Loading**: Google Fonts CDN (Inter, Lexend, JetBrains Mono)