# TutorVault — University, COGENT & GNC Tutor Data Portal

A centralized faculty & tutor record portal built with **Next.js (App Router)**, **Neon PostgreSQL (Drizzle ORM)**, and **Vercel** (with hybrid **Vercel Blob / Neon DB** document storage).

Designed so college/institute administrators can store complete tutor profiles once and quickly fill **VNSGU HRMS**, **COGENT (`affiliation.gujgov.edu.in`)**, **GNC (Gujarat Nursing Council)**, or any university portal, track **multiple institute entries & exits**, upload **multiple experience & relieving certificates**, and export **multi-sheet Excel (`.xlsx`)** or **CSV** files.

## Features

- **Complete Master Profile (VNSGU HRMS + COGENT + GNC)**:
  - College Details, Personal Details, Employment Details, Joining & Probation Dates, Retirement/Exit Details, Contact Details, Subject Appointment & Weekly Workload, Govt & University Approvals, GNC Registration/Renewal & Qualifications, Dual Emergency Contacts (ICE 1 & ICE 2), Current & Permanent Address (with Same-as-Current sync), Physical Handicap (PH), and Miscellaneous/KYC/Bank (PAN, EPIC, Aadhar, Bank AC, IFSC, Vehicle No).
- **Multiple Entries & Exits Across Institutes**:
  - Add unlimited institute entry/exit stints (Nursing Colleges, Hospitals, Universities) with joining/relieving dates, exit reasons, Experience Certificate No & Issue Date, Relieving Certificate No & Issue Date, and automatic Net Total Experience calculation.
- **Document & Certificate Vault (Hybrid Neon DB / Vercel Blob)**:
  - Attach multiple Experience Certificates, Relieving Certificates, and Appointment Letters directly to each institute entry/exit.
  - Upload Master Documents (Employee Photo, Signature, PAN Card, Cheque Book / Pass Book, RC Book, Aadhar, GNC Registration, Degrees, Approvals) with a VNSGU checklist.
  - Uses **Vercel Blob** automatically when `BLOB_READ_WRITE_TOKEN` is configured, or stores files directly in **Neon PostgreSQL** when no Blob token is set.
- **1-Click Portal Quick-Copy**:
  - Dedicated copy buttons for COGENT Basic Detail, GNC Summary, and VNSGU HRMS sections with dates formatted as `dd/mm/yyyy`.
- **Multi-Sheet Excel (`.xlsx`) & CSV Export**:
  - Downloads a 3-sheet Excel workbook (`Tutors Master (VNSGU)`, `Entries & Exits History`, `COGENT & GNC Sheet`) for all tutors or a single tutor.
- **Admin Login Protection**:
  - Protected via `src/proxy.ts` and HMAC-SHA256 signed HTTP-only session cookies.

## Deploying to Vercel + Neon

1. **Create a Neon PostgreSQL database** at [neon.tech](https://neon.tech) and copy the connection string (`DATABASE_URL`).
2. **Push this repository to GitHub** and import it into **Vercel**.
3. **Add Environment Variables in Vercel**:
   - `DATABASE_URL` = Your Neon PostgreSQL connection string
   - `ADMIN_USERNAME` = Admin username (e.g. `admin`)
   - `ADMIN_PASSWORD` = Strong admin password
   - `AUTH_SECRET` = Random secret string (32+ characters)
   - `BLOB_READ_WRITE_TOKEN` *(Optional)* = Add only if you attach a Vercel Blob store; otherwise documents are stored inside Neon DB.
4. **Deploy**! Tables (`tutors`, `tutor_experiences`, `tutor_documents`) are created automatically on first request, or you can push manually with `npm run db:push`.

## Local Development

```bash
cp .env.example .env.local
# Fill in DATABASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET in .env.local
npm install
npm run db:push   # optional; also auto-initializes on first API call
npm run dev
```
