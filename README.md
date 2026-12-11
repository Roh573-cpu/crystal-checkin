# Crystal Group Check-ins

An internal monthly performance check-in tool built for a 20-person team at Crystal Group. Managers can review employees across core dimensions, run pre-submission feedback checks, and track team review completion, while employees can view their review history and 3-month performance summaries.
- **Live Demo:** https://crystal-checkin.vercel.app

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **AI Integration:** Google Gemini API (`@google/genai`) with Zod schema validation

## Core Features

- **Role Switcher:** Instant switching between the Engineering Manager account (Sarah Jenkins) and 20 employee accounts across Engineering, Design, Product, and Operations using a searchable selector.
- **Manager Dashboard:** Team overview displaying latest average scores and current-month review status, paired with a slide-over drawer to score Output Quality, Attendance, and Teamwork (1–5) and submit reviews directly to Supabase.
- **Pre-Submission Feedback Check:** Server-side Gemini integration that flags mismatches between numeric scores and written comments (such as low scores paired with positive praise) or overly vague feedback, offering a concise rewrite before submission.
- **Employee Dashboard & 3-Month Brief:** Chronological timeline of monthly reviews with dimension breakdowns and an on-demand 3-sentence summary covering strengths, score trends, and a focus area for the upcoming month.
- **Demo Data Seeding:** One-click seed action when the database is empty to populate historical reviews across previous months while leaving a few employees pending for the current cycle.

## Project Structure

```text
crystal-checkin/
├── app/
│   ├── api/ai/route.ts         # Server-side Gemini handler (draft checks & briefs)
│   ├── employee/page.tsx       # Employee review timeline & summary view
│   ├── manager/page.tsx        # Manager team overview & review drawer
│   └── page.tsx                # Role-switcher entry screen
├── components/                 # Modular UI components (table, drawer, timeline, inputs)
├── lib/
│   ├── roster.ts               # Manager and 20-person employee roster
│   ├── score.ts                # Score averaging and formatting utilities
│   ├── seed.ts                 # Historical review generator
│   ├── session.ts              # Client-side role session persistence
│   └── supabase.ts             # Supabase client and database queries
├── supabase/
│   └── schema.sql              # Reviews table definition and constraints
└── types/
    └── index.ts                # Shared TypeScript interfaces
