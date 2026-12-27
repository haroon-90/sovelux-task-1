# Corbel Software — Client Enquiry Management App

A full-stack client enquiry management application built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, created for **Full Stack Development — Internship Task 1**.

## Features

- **Enquiry Intake Form** with fields for full name, email address, service of interest, and project message, plus clear labels, character counter, and both client-side and server-side validation.
- **Backend REST API & Persistent Database** (`/api/enquiries` and `/api/enquiries/[id]`) storing records atomically in `data/enquiries.json`, automatically seeded with 12 fictional sample enquiries on first run.
- **Enquiry List Screen** displaying each enquiry's reference ID, client name, email, selected service, submission date, and current status (`New`, `In Review`, `Contacted`, `Closed`).
- **Detail Drawer & Status Workflow** to inspect full enquiry details, copy email or reference ID, update status immediately, save internal follow-up notes, or delete records with inline confirmation.
- **Search, Filtering, Sorting & CSV Export** by name, email, reference ID, service category, status, and date/name sort order.
- **Overview Screen** showing live breakdowns by status and service alongside the oldest enquiries awaiting reply.
- **Responsive Design** tailored for both desktop tables and mobile touch layouts.

## Tech Stack

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Backend:** Next.js API Route Handlers (`GET`, `POST`, `PATCH`, `DELETE`)
- **Storage:** Atomic JSON file database (`data/enquiries.json`) with write-queue concurrency safety

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
