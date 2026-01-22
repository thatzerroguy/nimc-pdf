# Project Plan: Secure Large PDF Viewer

## Current Understanding
- **Goal:** Build a web interface to view a specific large PDF (~300MB) located in `public/NIMC DOC.pdf`.
- **Key Constraints:**
  - Users must **NOT** be able to download the original file easily.
  - The content needs to be optimized for viewing (extraction/mapping) due to the large file size.
- **Tech Stack:** Next.js 16, React 19, Tailwind CSS.

## Architecture Strategy: "Split & Serve"
Loading a 300MB PDF directly in the browser is inefficient and prone to crashing mobile devices. To address the "extraction" and performance requirement, we will:
1.  **Pre-process:** Create a script to split the giant PDF into individual, lightweight PDF pages (e.g., `page-1.pdf`, `page-2.pdf`) or images.
2.  **Serve:** The frontend will only load the specific page the user is currently viewing.
3.  **Protect:** Since the original 300MB file is never sent to the client in full, downloading the "whole document" becomes significantly harder. We will add UI layers to prevent saving images/pages.

---

## Step-by-Step Plan

### Phase 1: Preparation & dependencies
- [ ] Install `pdf-lib` (for server-side splitting) and `react-pdf` (for client-side rendering).
- [ ] Create a `scripts` folder for the processing tool.

### Phase 2: Content Extraction (The "Splitter")
- [ ] Create `scripts/split-pdf.ts`.
- [ ] Implement logic to:
    - Load `public/NIMC DOC.pdf`.
    - Iterate through all pages.
    - Save each page as a separate file in `public/split-pdf/page-{n}.pdf`.
    - Generate a `metadata.json` containing total page count.
- [ ] Run the script to generate the assets.

### Phase 3: Frontend Viewer
- [ ] Create a reusable `PdfViewer` component.
    - [ ] State management for `currentPage`.
    - [ ] Fetch `metadata.json` to determine navigation limits.
    - [ ] Render the specific page file using `react-pdf`.
- [ ] Implement Navigation UI (Next, Previous, Jump to Page).

### Phase 4: Security & Optimization
- [ ] **Disable Download:**
    - [ ] CSS `user-select: none` to prevent text selection/copying.
    - [ ] Disable Right-Click (Context Menu) on the viewer.
    - [ ] Ensure no "Toolbar" is shown by the PDF renderer.
- [ ] **Lazy Loading:** Ensure only adjacent pages are pre-fetched.

### Phase 5: Integration
- [ ] Update `app/page.tsx` to display the viewer.
- [ ] Verify performance with the generated assets.

---

## Clarifying Questions
1. Do you have a specific preference for the extracted format (Images vs. Single-page PDFs)? *Assumption: Single-page PDFs retain text clarity better at different zoom levels.*
2. Is the "extraction" meant to be searchable text (HTML) or just visual? *Assumption: Visual fidelity is priority, search is secondary.*