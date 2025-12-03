# ARDRA — Adaptive Reading & Digital-Readiness Accelerator

**Owner / Presenter:** Sekeitha Osborne, Onboarding Specialist, Campus  
**Purpose:** Demo + API + Integration artifacts to implement a pre-onboarding **pre-attrition** engine that uses a short multimodal diagnostic (reading comprehension, read-aloud fluency, digital tasks) to automatically sort students into targeted micro-learning cohorts delivered in the LMS and Zoom.  

This repo contains:
- A full-stack React + Express demo that implements diagnostic → scoring → cohort assignment.
- `cohorting-openapi.yaml` — OpenAPI spec for the Cohorting Engine (production-ready).
- `lti-manifest.json` — sample LTI 1.3 manifest for launching ARDRA from the LMS.
- LTI endpoints & Zoom webhook spec.
- Guidance on wiring production services (Speechace, Verbit, Panopto/Kaltura, Gemini AI).

---

## Executive Summary (Onboarding Specialist Perspective)

**Our problem:** Students "melt" between admission and onboarding because many lack reading fluency, comprehension, and basic digital skills. 

**Our solution:** A short diagnostic that produces explainable readiness scores and automatically places students into 2–3 micro-learning sessions before onboarding. 

**Benefits:**
- Reduce pre-term attrition (target 15% relative reduction).
- Increase onboarding completion and reduce staff remedial time.
- Measurable ROI via a randomized pilot and scalable architecture.

The artifacts below let engineering run a demo and register production integrations in the Campus LMS and Zoom.

---

## Quickstart — Run Demo

### Prerequisites
- Node.js 18+
- PostgreSQL database (provided by Replit)

### 1) Run on Replit

1. Click the "Run" button or use the Start application workflow
2. The app will be available at the provided Replit URL
3. Navigate to `/` to start a student diagnostic
4. Navigate to `/dashboard` to view the coach dashboard

### 2) Run Locally

```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Start development server
npm run dev
```

Open http://localhost:5000 to access the application.

---

## Application Structure

### Student Diagnostic Flow
1. **Consent** — FERPA-compliant recording consent modal
2. **Reading Comprehension** — Read passage, write summary, answer comprehension questions
3. **Read-Aloud Recording** — Record oral reading (can skip for demo)
4. **Digital Skills** — Complete 4 digital literacy tasks
5. **Results** — View scores and cohort assignment

### Coach Dashboard
- **Dashboard** — Overview stats, upcoming sessions, flagged items
- **Students** — Full roster with diagnostic scores
- **Cohorts** — Manage learning cohorts by type
- **Flagged** — Review queue for low-confidence assessments
- **Analytics** — Completion funnels, score distributions, pilot metrics

---

## Cohort Types

| Cohort | Criteria | Focus |
|--------|----------|-------|
| **GREEN** | Composite ≥ 85 | Ready for onboarding |
| **FluencyLab** | FL < 65, others OK | Oral reading practice |
| **ComprehensionLab** | RC < 65, others OK | Reading strategies |
| **DigitalSkillsLab** | DL < 65, others OK | Tech fundamentals |
| **RESCUE** | Composite < 65 or 2+ weak areas | Intensive support |

---

## API Endpoints

### Diagnostic API
- `POST /api/diagnostic/submit` — Submit diagnostic assessment
- `GET /api/passages` — Get reading passages

### Coach API
- `GET /api/dashboard/stats` — Dashboard statistics
- `GET /api/students` — Student roster with scores
- `GET /api/cohorts` — Cohort list with students
- `GET /api/review-queue` — Flagged items for review
- `GET /api/analytics` — Analytics data

### Data Export API (JSON for Spreadsheets)
- `GET /api/export/diagnostics` — Full diagnostic data with responses and scores
- `GET /api/export/students` — Student roster with readiness scores and cohort assignments
- `GET /api/export/cohorts` — Cohort details with coach and student lists

**Export Response Format:**
```json
{
  "exportDate": "2025-12-03T19:34:51.068Z",
  "recordCount": 5,
  "columns": ["Student ID", "Student Name", "RC Score (0-100)", ...],
  "data": [
    {"Student ID": "s_001", "Student Name": "Alex Demo", "RC Score (0-100)": 72, ...}
  ]
}
```

The export includes proper labels for spreadsheet import:
- **Student Information**: ID, Name, Email, Program, Time Zone, ESL Flag
- **Reading Comprehension**: Summary Response, Q1-Q3 Answers, Scores, AI Rationale
- **Oral Fluency**: Audio URL, Transcript, WPM, Pronunciation, Prosody Scores
- **Digital Literacy**: Task 1-3 Completion, Individual Task Scores
- **Composite**: Overall Score, Confidence Level, Micro Tips
- **Cohort Assignment**: Cohort ID, Type, Status, Meeting Link

### Cohorting Engine API
- `POST /v1/cohorts/assign` — Assign students to cohorts
- `POST /v1/lms/groups` — Create LMS groups
- `POST /v1/zoom/meetings` — Create Zoom meetings

### Cohort Assignment Example

```bash
curl -X POST "https://your-domain.com/v1/cohorts/assign" \
  -H "Content-Type: application/json" \
  -H "X-ARDRA-API-KEY: your_api_key" \
  -d '{
    "students": [{
      "student_id": "s_demo_1",
      "name": "Alex Demo",
      "email": "alex@example.edu",
      "program": "Paralegal",
      "time_zone": "America/Los_Angeles",
      "availability": ["2025-12-02T17:00:00Z/2025-12-02T18:00:00Z"],
      "esl_flag": false,
      "readiness": {"RC": 72, "FL": 60, "DL": 85, "composite": 68}
    }],
    "coaches": [{"coach_id": "c_1", "capacity": 8, "time_zone":"America/Los_Angeles", "skills":["FL","RC"]}],
    "params": {"red_threshold": 65, "green_threshold":85, "max_cohort_size":4}
  }'
```

Response:
```json
{
  "cohorts": [{
    "cohort_id": "co_1234567890_abc123",
    "cohort_type": "FluencyLab",
    "students": [{"student_id": "s_demo_1", "name": "Alex Demo", "email": "alex@example.edu"}],
    "coach_id": "c_1",
    "status": "scheduled",
    "created_at": "2025-12-02T17:00:00Z"
  }]
}
```

The cohorting engine automatically:
- Creates coaches if they don't exist
- Creates students if they don't exist
- Assigns students to appropriate cohort types based on readiness scores
- Matches coaches to cohorts based on skills

### Zoom Meeting Creation Example

```bash
POST /v1/zoom/meetings
Content-Type: application/json

{
  "cohort_id": "co_123",
  "coach_id": "coach_456",
  "start_time": "2025-12-02T17:00:00Z",
  "duration_minutes": 30
}
```

When Zoom credentials are configured, this calls the Zoom API:
```
POST https://api.zoom.us/v2/users/{userId}/meetings
Headers: Authorization: Bearer {access_token}
Payload: {
  "topic": "ARDRA Fluency Lab - Cohort co_123",
  "type": 2,
  "start_time": "2025-12-02T17:00:00Z",
  "duration": 30,
  "settings": {
    "auto_recording": "cloud",
    "participants_video": false,
    "host_video": true
  }
}
```

Response:
```json
{
  "meeting_link": "https://zoom.us/j/123456789",
  "meeting_id": "123456789",
  "start_url": "https://zoom.us/s/123456789?zak=..."
}
```

---

## Production Notes

### Replace Demo Heuristics With:
- **Video Capture:** Panopto/Kaltura for recording
- **Speech Recognition:** Speechace for pronunciation scoring with forced alignment
- **Transcription:** Verbit for FERPA-compliant audio transcription
- **LLM Scoring:** Currently using Gemini AI; can swap for OpenAI/Anthropic

### Compliance Requirements:
- Ensure FERPA compliance with explicit consent flow before recording
- Implement data retention policies for audio/transcripts
- Use LTI 1.3 for embedding in the LMS
- Use AGS (Assignment and Grade Services) to return outcomes

### Zoom Integration:
To enable real Zoom meeting creation, set these environment variables:
- `ZOOM_ACCOUNT_ID` — Your Zoom account ID
- `ZOOM_CLIENT_ID` — Server-to-Server OAuth app client ID
- `ZOOM_CLIENT_SECRET` — Server-to-Server OAuth app client secret

Without these, the app uses mock meeting links for demo purposes.

### LTI 1.3 Integration:
See `lti-manifest.json` for the LTI configuration. Register the tool in your LMS with:
- Launch URL: `https://your-domain.com/lti/launch`
- JWKS URL: `https://your-domain.com/.well-known/jwks.json`
- Login URL: `https://your-domain.com/lti/login`

---

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL with Drizzle ORM
- **AI:** Google Gemini for reading comprehension scoring
- **State Management:** TanStack Query (React Query)

---

## Contact

**Sekeitha Osborne** — Onboarding Specialist, Campus
