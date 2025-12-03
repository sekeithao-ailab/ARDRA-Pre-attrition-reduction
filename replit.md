# ARDRA - Adaptive Reading & Digital-Readiness Accelerator

## Overview

ARDRA is a pre-onboarding diagnostic system that assesses student readiness across three dimensions: reading comprehension, oral reading fluency, and digital literacy. The application automatically places students into targeted micro-learning cohorts based on their assessment results, aiming to reduce pre-term attrition by identifying and addressing skill gaps before students begin their academic programs.

The system serves two primary user groups:
- **Students**: Complete a 20-25 minute multimodal diagnostic assessment
- **Coaches/Administrators**: View dashboards, manage cohorts, review flagged assessments, and track analytics

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component Library**: Radix UI primitives with shadcn/ui components, styled using Tailwind CSS following Material Design 3 principles adapted for educational contexts

**Design System**:
- Typography: Inter for primary text, JetBrains Mono for technical/diagnostic data
- Color scheme: Neutral base with semantic color coding for cohort types (GREEN, RESCUE, FluencyLab, ComprehensionLab, DigitalSkillsLab)
- Layout: Single-column flow for student diagnostics (max-w-3xl), multi-column grid dashboards for coaches
- Accessibility: WCAG AA compliance target with keyboard navigation and FERPA-compliant consent flows

**State Management**: TanStack Query (React Query) for server state with optimistic updates and caching

**Routing**: Wouter for lightweight client-side routing with separate route trees for student and coach experiences

**Key Pages**:
- Student flow: Home → Diagnostic (consent → reading → recording → digital skills → results)
- Coach flow: Dashboard → Cohorts → Students → Flagged Queue → Analytics

### Backend Architecture

**Runtime**: Node.js with Express.js server framework

**Language**: TypeScript with ES modules

**API Design**: RESTful endpoints under `/api` namespace:
- `/api/diagnostic/submit` - Process diagnostic submissions
- `/api/cohorts/assign` - Assign students to cohorts
- `/api/students` - Student roster management
- `/api/review-queue` - Flagged assessments requiring human review

**Business Logic**:
- Cohorting engine: Deterministic algorithm using composite readiness scores and threshold-based assignment
- Scoring system: Multi-modal assessment processing (RC via LLM, FL via simulated ASR, DL via task validation)
- Confidence tracking: Low-confidence results flagged for human review

**Session Management**: Express-session with connect-pg-simple for PostgreSQL-backed sessions

### Data Storage

**Database**: PostgreSQL via Neon serverless driver with WebSocket support

**ORM**: Drizzle ORM for type-safe database queries and schema management

**Schema Design** (core tables):
- `students`: Student profiles with LMS IDs, demographics, availability
- `coaches`: Coach profiles with capacity and skills
- `passages`: Reading passage library with grade levels
- `diagnostics`: Assessment results with scores, confidence, and audio links
- `cohorts`: Cohort assignments with meeting schedules and Zoom links
- `cohort_students`: Many-to-many relationship between students and cohorts
- `review_queue`: Flagged diagnostics requiring manual review
- `audit_logs`: Audit trail for compliance
- `experiment_assignments`: A/B test assignments for RCT measurement

**Migrations**: Managed via drizzle-kit with schema-first workflow

### AI/LLM Integration

**Provider**: Google Gemini AI via Replit AI Integrations service (no API key required, usage charged to Replit credits)

**Use Cases**:
1. **Reading Comprehension Scoring**: Evaluates student summaries and answers against passages using structured prompts with 0-4 rubric scoring
2. **Session Agenda Generation**: Creates personalized cohort meeting agendas based on student needs
3. **Feedback Generation**: Produces actionable micro-tips for student improvement

**Implementation Pattern**: Async API calls with structured JSON responses, confidence scoring, and error handling for degraded service

### External Dependencies

**Planned Integrations** (not yet implemented in codebase):
- **LMS**: LTI 1.3 integration for seamless launch from learning management system
- **Video Conferencing**: Zoom API for automated meeting creation and webhook handling for recording callbacks
- **Speech Recognition**: Speechace or similar ASR service for fluency scoring with forced alignment
- **Transcription**: Verbit for audio transcription with FERPA compliance
- **Experiment Framework**: GrowthBook for randomized controlled trial assignment and feature flags
- **Analytics**: BigQuery or similar for event logging and dashboarding

**Current Mock Implementations**: Fluency scoring, digital task validation, and cohort scheduling are currently simulated with deterministic algorithms for demonstration purposes.

### Build and Deployment

**Development**: Vite dev server with HMR, proxied API requests to Express backend

**Production Build**:
- Client: Vite builds React app to `dist/public`
- Server: esbuild bundles Express server to `dist/index.cjs` with selective dependency bundling to optimize cold start times
- Single deployment artifact serves both static assets and API

**Environment Requirements**:
- `DATABASE_URL`: PostgreSQL connection string (Neon)
- `AI_INTEGRATIONS_GEMINI_API_KEY`: Gemini API key (provided by Replit)
- `AI_INTEGRATIONS_GEMINI_BASE_URL`: Gemini API base URL (provided by Replit)

### Security and Compliance

**FERPA Compliance**:
- Explicit recording consent modal with retention policy disclosure
- Audio/transcript data retention controls
- Audit logging for all data access

**Authentication**: Passport.js integration planned (not yet implemented)

**Data Protection**:
- Session-based authentication with secure cookie configuration
- Input validation using Zod schemas
- Rate limiting on API endpoints (planned)