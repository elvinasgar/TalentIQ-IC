# TalentIQ by IndustrCons — Frontend MVP

Career & talent intelligence platform. This repository is the **frontend-only MVP**: React, TypeScript, Tailwind CSS and LocalStorage.
No backend, database, authentication or payments are included yet.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run preview    # serve the production build on :4173
```

## What works

| Module | Status | Notes |
|---|---|---|
| Landing page | Works | Responsive; links only to pages that exist |
| Dashboard | Works | Profile completeness, KPIs, pipeline, next steps |
| CV Studio | Works | Create, edit, validate, duplicate, delete, versions, live preview, PDF export, print |
| CV Analysis | Works | **Rule-based** score with weighted, explained criteria (not AI) |
| CV vs Vacancy | Works | Upload your CV (PDF, Word, .txt, .md) or pick a CV from CV Studio, then compare with any vacancy in any profession. **Rule-based**, files are read in the browser only |
| Job Matching | Works | Paste/upload .txt/.md job description; **rule-based** match; cover letter is a **demo template** |
| Career Roadmap | Works | **Template-based** (demo), industry × level library |
| Interview Simulator | Works | Demo question bank; **rule-based** feedback; STAR template |
| Career Portfolio | Works | Edit, validate, export as a standalone HTML file |
| Application Tracker | Works | Pipeline board + list, search, filter, sort, add/edit/delete, status moves |
| Settings | Works | Profile, default template, AI status, export/reset/delete data |
| Email & Gmail | Works | Gmail layout and search guide; CV hand-off with prefilled subject and body |
| Vacancies | Works | Fictional sample vacancies in 8 fields; save one and compare it with your CV |
| Skill Gap | Works | **Rule-based** comparison of one CV with every sample role; shows skills to develop most often |
| Follow-up Assistant | Works | Finds applications waiting for a reply and drafts a follow-up; Gmail hand-off, nothing is sent |
| Motivation Letter | Works | **Demo template** built from profile and CV facts; English only for now |
| LinkedIn & GitHub | Works | Text drafts for the LinkedIn headline, About section and a GitHub profile README |
| Statistics | Works | Counts by status, applications per month and CV score history, from local data only |

CV Studio also includes: a visual template gallery (7 layouts), photo upload (resized in the browser), accent colour, extra sections (languages, volunteering, and so on), Word (.docx) export, Gmail hand-off, upload of your own PDF/Word file (kept on this device, up to 1.5 MB), and fictional professional CV examples.
CV Analysis offers three review lenses (ATS, HR screener, project/hiring manager), layout checks, and a copy-paste AI review prompt. TalentIQ never calls an AI service for it.

## Demo vs real

- Every result is labelled. "Rule-based" means deterministic local checks. "Demo" means sample or template content.
- Nothing is presented as AI output unless a server AI service is configured (see below). No such service is included in this repo.
- Sample data (persona "Aysel Karimova") is fictional and seeded on first visit. Reset or delete it in Settings.

## Architecture

```
src/
  components/   UI primitives (ui/), layout (AppShell), feature components (cv/)
  pages/        One file per route; pages only compose components and services
  hooks/        useStored (subscribe to storage), useTransientMessage
  services/
    storage/      StorageAdapter interface + LocalStorageAdapter (the only code touching localStorage)
    repositories/ Collection/Singleton contracts + concrete repositories (swap for API clients later)
    analysis/     Rule-based CV analyzer and job matcher (pure functions)
    ai/           aiGateway: single entry point for AI; falls back to demo output
    career/       Roadmap templates, cover letter draft
    interview/    Question bank and answer evaluation
    cv/           Resume helpers, validation, bullet tips
    export/       PDF (jsPDF) and portfolio HTML export
  data/         Sample data, skill taxonomy, role keyword libraries
  types/        Domain models (mirror the planned database entities)
```

Components never call `localStorage` or AI endpoints directly. Pages read through repositories and call services.

## Environment variables

See `.env.example`. There are no secrets in the frontend. `VITE_AI_ENDPOINT` must point to **your own server**, which holds provider keys.

## Known limitations

- No login, registration, password recovery or account system. Settings explains this.
- No backend, so no public hosted portfolio URL. Export the HTML file and host it yourself.
- No real AI analysis, rewriting, or generated interview questions. The `aiGateway` is ready for a server endpoint.
- Interface language: English and Azerbaijani (switch in the header). Translation covers navigation, the landing page and the new pages. The Dashboard, CV Studio, CV Analysis, Tracker, Interview, Roadmap, Portfolio, Email and Settings screens are still English.
- Motivation letter and follow-up drafts: the letter is English only; follow-up drafts follow the interface language.
- Job URLs are stored for reference only. Browsers cannot fetch job pages reliably, so paste the text.
- PDF and Word reading happens in the browser. Scanned PDFs have no text layer and must be pasted instead. Formatting such as tables and columns may come out in a different order.
- The comparison is keyword overlap, not an assessment of the candidate. It does not understand meaning, synonyms in other languages, or seniority beyond the years stated.
- Not built: Pricing, About, Contact, Features, Login and Register pages; admin pages; recruiter portal; subscriptions; voice and video interviews.
- Photos are not embedded in the Word (.docx) export. The PDF and on-screen versions include them.
- Gmail cannot receive an attachment from a link. Users download the file and attach it in Gmail themselves.
- Uploaded files and photos are stored in browser LocalStorage (about 5 MB in total), so large files may fail to save. The app shows a message when this happens.
- Grammar checking, recruiter-perspective review and ATS-parsing guarantees are out of scope. No compatibility claims are made.
- Data is per browser. Clearing site data erases it, so export a backup first.

## Next steps (backend phase)

1. Implement API-backed repositories behind the existing `Collection`/`Singleton` contracts.
2. Add authentication and row-level security, then move `profile`/`resumes`/`applications` server-side.
3. Implement the server AI endpoint with provider keys, structured JSON validation, usage logging and quotas.
4. Add the missing public and admin pages once the core flows are backed by real data.

## Stability

The app wraps every screen in an error boundary. If saved data is damaged, the user sees a recovery panel with **Reload** and **Clear saved data** buttons instead of a blank page.

## Single-file preview

`dist/` holds the production build. To make a single HTML file that opens without a server, run `npm run build`, then inline `dist/assets/*.js` and `dist/assets/*.css` into `dist/index.html`. The project is not configured to do this automatically.

PDF and Word reading loads extra files on demand, so the single HTML file cannot read PDFs or Word files. Use the GitHub Pages version for those.
