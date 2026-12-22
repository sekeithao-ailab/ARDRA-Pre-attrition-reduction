# ARDRA: Adaptive Reading & Digital-Readiness Accelerator

A pre-onboarding diagnostic that scores a new student's reading comprehension, oral reading fluency and digital skills in about 20 minutes, then automatically places them in a small support cohort before their program starts.

## The problem

Students drop out between admission and their first day. A common cause is a gap nobody measured: reading fluency, comprehension or basic digital skills. By the time staff notice, the student has already left.

ARDRA finds the gap in one short session and routes each student to the right help while there is still time to act. The design target is a 15% relative reduction in pre-term attrition, to be tested with a randomized pilot. That number is a goal, not a measured result.

## Why I built this

I built ARDRA from my work in student support. As a senior onboarding specialist at Campus, I launched an exit interview program that ran for a year and reached about 85 former students. Those conversations shaped ARDRA's goal: find the gaps early and get each student to the right help while there is still time.

## How it works

**Student flow**

1. **Consent.** A recording consent step designed around FERPA requirements.
2. **Reading comprehension.** Read a passage, write a summary, answer questions. An LLM (Google Gemini) scores the summary against a rubric and returns its reasoning.
3. **Read-aloud.** Record a short oral reading.
4. **Digital skills.** Complete tasks in a simulated LMS and email inbox.
5. **Results.** Scores, practical tips and a cohort assignment.

**Cohorting engine**

A deterministic rules engine turns the three scores into a placement, so every assignment can be explained.

| Cohort | Rule | Focus |
|---|---|---|
| GREEN | Composite 85 or higher | Ready for onboarding |
| FluencyLab | Fluency below 65, others fine | Oral reading practice |
| ComprehensionLab | Comprehension below 65, others fine | Reading strategies |
| DigitalSkillsLab | Digital skills below 65, others fine | Tech fundamentals |
| RESCUE | Composite below 65, or two or more weak areas | Intensive support |

The engine splits each cohort into small groups (four students by default) and matches each group to a coach by skill. A separate endpoint creates the group's meeting.

**Human review**

Every score carries a confidence level. Low-confidence results go to a flagged queue for a person to review instead of being placed automatically.

**Coach dashboard**

Overview stats, student roster with scores, cohort management, the flagged queue, analytics (completion funnel, score distributions) and data export.

## API

| Endpoint | Purpose |
|---|---|
| `POST /api/diagnostic/submit` | Submit and score a diagnostic |
| `POST /v1/cohorts/assign` | Assign students to cohorts and coaches |
| `POST /v1/lms/groups` | Create an LMS group for a cohort |
| `POST /v1/zoom/meetings` | Create the cohort's meeting |
| `POST /v1/webhooks/zoom/recording_completed` | Receive recording-complete events |
| `GET /api/review-queue` | Flagged diagnostics awaiting review |
| `GET /api/export/diagnostics`, `/students`, `/cohorts` | Labeled JSON exports ready for a spreadsheet |
| `GET /v1/health` | Health check |

Example cohort assignment:

```bash
curl -X POST "http://localhost:5000/v1/cohorts/assign" \
  -H "Content-Type: application/json" \
  -d '{
    "students": [{
      "student_id": "s_demo_1",
      "name": "Alex Demo",
      "email": "alex@example.edu",
      "program": "Paralegal",
      "time_zone": "America/Los_Angeles",
      "esl_flag": false,
      "readiness": {"RC": 72, "FL": 60, "DL": 85, "composite": 68}
    }],
    "coaches": [{"coach_id": "c_1", "capacity": 8, "time_zone": "America/Los_Angeles", "skills": ["FL", "RC"]}],
    "params": {"red_threshold": 65, "green_threshold": 85, "max_cohort_size": 4}
  }'
```

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL with Drizzle ORM (students, coaches, passages, diagnostics, cohorts, review queue, audit logs)
- **AI:** Google Gemini for rubric-based comprehension scoring
- **Integrations:** Zoom Server-to-Server OAuth for meeting creation

## Status

A working demo with real and simulated parts.

- **Real:** the diagnostic flow, LLM comprehension scoring, the cohorting engine, the review queue, the dashboard and exports.
- **Simulated:** fluency scoring. The read-aloud step uses mock speech metrics. A production version would use a speech-scoring service.
- **Optional:** Zoom. With credentials set, the app creates real meetings. Without them it returns mock meeting links.
- **Not built:** LTI 1.3 launch from an LMS and grade passback. These are the next integration steps.

All student data in the demo is sample data.

## Run it

Requires Node.js 18+ and a PostgreSQL database.

```bash
npm install
npm run db:push
npm run dev
```

Open `http://localhost:5000` for the student diagnostic and `/dashboard` for the coach view.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AI_INTEGRATIONS_GEMINI_API_KEY`, `AI_INTEGRATIONS_GEMINI_BASE_URL` | Gemini endpoint for comprehension scoring |
| `ZOOM_ACCOUNT_ID`, `ZOOM_CLIENT_ID`, `ZOOM_CLIENT_SECRET` | Optional. Enables real Zoom meetings |

## About

Built by Sekeitha Osborne, Student Support Team Lead at Campus. I build AI tools and workflows that keep a person in control.

[LinkedIn](https://www.linkedin.com/in/sekeitha-osborne-ab43ab45/) | [More projects](https://github.com/sekeithao-ailab)
