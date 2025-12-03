# ARDRA Design Guidelines

## Design Approach

**Selected Framework**: Material Design 3 principles adapted for educational assessment
**Rationale**: Information-dense application requiring clarity, accessibility, and efficient data presentation. Material's component patterns excel at form inputs, data tables, progress indicators, and feedback states—critical for diagnostic workflows and coach dashboards.

**Core Principles**:
- **Clarity over decoration**: Clean, scannable interfaces that reduce cognitive load during assessments
- **Trust through consistency**: Predictable patterns build confidence for first-time diagnostic takers
- **Hierarchy through scale and weight**: Guide attention without visual noise
- **Encouraging tone**: Educational warmth without sacrificing professionalism

## Typography

**Font Stack**: 
- Primary: Inter (via Google Fonts CDN) - exceptional readability for data-dense screens and forms
- Monospace: JetBrains Mono - for diagnostic IDs, timestamps, technical data

**Hierarchy**:
- Page Titles: text-4xl font-bold (students) / text-3xl font-semibold (dashboards)
- Section Headers: text-2xl font-semibold
- Card Titles: text-lg font-medium
- Body Text: text-base font-normal, leading-relaxed
- Labels: text-sm font-medium uppercase tracking-wide
- Metrics/Scores: text-3xl font-bold (dashboard) / text-xl font-semibold (cards)
- Helper Text: text-sm text-gray-600

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16 (p-2, m-4, gap-6, py-8, space-y-12, p-16)

**Grid Strategy**:
- Student Diagnostic: Single-column flow (max-w-3xl) for focused progression
- Coach Dashboard: 12-column grid with 2-column sidebar (w-64) + main content area
- Analytics: Multi-column cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)

**Container Widths**:
- Diagnostic pages: max-w-3xl mx-auto
- Dashboard content: max-w-7xl mx-auto
- Data tables: w-full with horizontal scroll on mobile

## Component Library

### A. Student Diagnostic Interface

**Consent Screen**:
- Centered card (max-w-2xl) with clear FERPA language
- Checkbox with large click area
- Primary CTA: "I Agree & Begin Assessment" (w-full on mobile, w-auto on desktop)

**Progress Indicator**:
- Sticky top bar with step progression (Reading → Recording → Digital Skills)
- Linear progress bar showing completion percentage
- Current step highlighted, completed steps with checkmark icons

**Reading Comprehension Section**:
- Passage in bordered container (p-6 bg-gray-50 rounded-lg) with comfortable line-height (leading-relaxed)
- Textarea for summary: h-32 with character counter (bottom-right)
- Multiple choice prompts: radio buttons with generous spacing (space-y-4), full-width labels

**Audio Recording Widget**:
- Large recording button (w-24 h-24 rounded-full) with pulsing animation during capture
- Waveform visualization (simple SVG bars) during playback
- Status messages: "Ready to record" / "Recording..." / "Processing..."
- Playback controls: compact play/pause/re-record buttons
- Audio quality guidance card above recorder (border-l-4 border-blue-500 bg-blue-50 p-4)

**Digital Skills Tasks**:
- Task cards with numbered badges (1, 2, 3...)
- Simulated LMS interface with authentic-looking file upload, form fields
- Success checkmarks appear on completion
- Clear instructions with icon support

**Submission Summary**:
- Three-column card grid showing RC/FL/DL preliminary scores
- Score gauges (circular progress indicators)
- 3-5 micro-tips in bordered list items
- "View Full Results" CTA

### B. Coach Dashboard

**Navigation**:
- Left sidebar (w-64) with icon+label menu items
- Sections: Dashboard, Cohorts, Students, Analytics, Settings
- Active state: border-l-4 with background tint

**Header Bar**:
- Coach name + avatar (top-right)
- Quick actions dropdown
- Notification bell with badge counter

**Main Dashboard View**:
- Stats cards in 4-column grid: total students, avg readiness, cohorts active, flagged students
- Each card: large number (text-3xl font-bold), label (text-sm), trend indicator (↑ arrow + percentage)

**Student Roster Table**:
- Sortable columns: Name, Program, RC, FL, DL, Composite, Confidence, Status
- Score cells: color-coded badges (red <65, yellow 65-85, green ≥85)
- Confidence indicators: small icons (! for low confidence)
- Row actions: dropdown menu (Schedule 1:1, Send Message, View Details)
- Filters: multi-select dropdowns for cohort, program, risk level
- Search bar with debounced input

**Cohort Detail Card**:
- Header: cohort type badge, meeting time, Zoom link button
- Student list with mini profile cards (avatar, name, composite score)
- AI-Generated Agenda section: numbered timeline with duration estimates
- Action buttons: Start Session, Edit Cohort, Send Reminder

**Flagged Students Queue**:
- Compact list with priority indicators (high/medium/low)
- Quick preview: name, issue type, score, timestamp
- Expand accordion for details and action buttons

### C. Analytics Dashboards

**Charts**:
- Completion funnel: horizontal bar chart
- Readiness distribution: histogram with mean/median lines
- Cohort attendance: grouped bar chart by cohort type
- Pre-attrition trend: line chart with comparison bands

**Data Visualization Style**:
- Use distinct, accessible hues (avoid red/green only)
- Legends positioned top-right
- Tooltips on hover with detailed breakdowns
- Export buttons (CSV, PDF) in top-right of each chart

### D. Forms & Inputs

**Text Inputs**: 
- Border-b-2 style with label floating above
- Focus state: border thickens, label color changes
- Error state: border-red-500 with error text below

**Buttons**:
- Primary: solid with rounded-lg, px-6 py-3, font-medium
- Secondary: outline variant
- Tertiary: text-only with underline on hover
- Disabled: opacity-50 cursor-not-allowed

**Dropdowns/Selects**:
- Custom styled with chevron icon
- Options list with hover states
- Multi-select with chip badges

**Checkboxes/Radios**:
- Large clickable areas (min 44px)
- Custom styled with smooth transitions

## Animations

**Use sparingly**:
- Page transitions: subtle fade-in (150ms)
- Recording pulse: smooth scale animation
- Score gauges: animated fill on mount (500ms ease-out)
- Notification toasts: slide-in from top-right
- NO parallax, NO scroll-triggered animations, NO decorative motion

## Images

**Hero/Marketing**: Not applicable - this is a utility application, no landing page
**Dashboard**: Avatar images for coaches and students (rounded-full)
**Empty States**: Simple illustration SVGs (max 200px) for "No cohorts assigned," "No flagged students"
**Icons**: Heroicons (via CDN) throughout for navigation, actions, status indicators