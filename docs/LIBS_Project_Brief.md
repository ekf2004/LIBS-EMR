# LIBS Practice Management System — Master Project Brief (Updated March 2026)

## Overview

Building a **custom EMR from scratch** for Long Island Brain and Spine (LIBS), an interventional pain management practice led by Dr. Eric Crawford (Fanaee). The system will fully replace Athena — built in parallel, switched when ready. The practice operates across three office locations with facility procedures at two hospitals.

## Practice Locations
- **Offices**: West Islip (WI), Smithtown (ST), Bellmore (BM)
- **Facility procedures**: Good Samaritan Hospital HOPD (GSH), Babylon
- **Imaging sites**: ZP, Lenox, CHS, Standup, Northwell

## Key Staff
- **Dr. Eric Fanaee** — Pain management physician, partner/owner since 2020
- **Donna** — Procedure department manager (manages Nakia and the auth team)
- **Nakia** — Prior authorizations specialist (calls payers, manages denials, uploads notes)
- **Gina** — Office manager (scheduling decisions, patient screening, staff oversight)
- **Erika** — New patient coordinator (intake calls, insurance verification)
- **Checkout clerks** — Process follow-up forms, give referrals/procedure guides, schedule follow-ups
- **Radiology team** — Receives imaging orders from the queue

## Payer Mix
- Workers' Compensation / No-Fault (high auth burden, adversarial payers)
- Medicare / Medicare Advantage (anesthesia not covered for facility pain procedures)
- Commercial: Aetna, UHC, BCBS, Cigna, Oxford, Humana, many others
- Dr. Fanaee is OUT OF NETWORK with many commercial insurances
- Self-Pay

---

## System Architecture — Phased Build

### Phase 1: Practice Management + Workflow (NOW — IN PROGRESS)

#### 1A. Digital Follow-Up Plan (BUILT — v2)
File: `libs-follow-up.jsx`

Replaces the paper "yellow follow-up form." React application with persistent storage. Three action buttons open modals:

**TESTING modal:**
- Left column (routes to Radiology): MRI, CT, Other imaging with W/WO contrast, sedation flag, facility preference
- Right column (printed at checkout): UDS, EMG/NCS, STAT Doppler, X-Ray, Other tests

**REFERRALS modal:**
- All route to Checkout (clerk looks up info for patient)
- Neurology, Ortho, Rheumatology, Psych (SCS list), PCP, Neurosurgery, PT, Chiro, Acupuncture, Brace Rx, 2x Other

**BOOK FACILITY PROCEDURE modal (3-step):**

Step 1 — Procedure prep:
- Clearance (cardiac/medical/other with text fields for doctor name + phone)
- Timing: Next available / URGENT / When patient calls
- Facility: GSH / Babylon / First available
- Anticoag holds (Plavix, Xarelto, Eliquis, Pradaxa, Brilinta/Warfarin, Other)
- PST, GLP-1 stop, PRP, Procedure Change flag

Step 2 — Select procedure:
- Allergies, Anesthesia preferences, PMH, Orders, Equipment/Rep
- Full procedure catalog with ICD-10/CPT codes
- Side selectors (R/L/BL or R/L/ML depending on procedure)
- Level entry (quick-select buttons for Lumbar MBB "L3,4,5" and INTRACEPT "L3/L4/L5/S1", free text for others)
- RFA bilateral staging options
- "Other Procedure" entry for unlisted procedures
- Smart imaging code auto-selection:
  - Spine procedures → auto-check Fluoro/Spinal 77003-26
  - Joint injections + nerve blocks (except lumbar sympathetic) → auto-check Fluoro Non-Spinal 77002-26
  - Lumbar Sympathetic → auto-check 77003-26
  - Ultrasound 76942-26 → manual
  - Provider can override any auto-selection
- ALL SAME DAY toggle (requires MD approval popup, disables one-procedure limit)

Step 3 — Review & confirm: Full summary card → CONFIRM & ORDER

**Multi-procedure coexistence rules:**
- Only one "primary" procedure at a time (selecting a new one replaces the previous)
- EXCEPTIONS that can coexist with anything: TPI, GT Bursa Injection
- Shoulder trio can all be selected together: Shoulder Injection + Subacromial Injection + Suprascapular Nerve Block
- Caudal group can all be selected together: Caudal ESI + Ganglion Impar Block + Racz Catheter
- ALL SAME DAY mode overrides the one-procedure limit (with MD approval)

**Routing logic, checkout checklist, department queues, and history tabs** — see code for full implementation.

#### 1B. Procedure Department Queue (DESIGNED — pending Donna/Nakia input)
- Inbox with urgency tiers: Red (needs action now), Yellow (waiting on external), Blue (ready to work), Green (ready to schedule)
- Order detail view with full patient info, procedure details, authorization timeline, internal notes
- Assignment to team members (3+ people on procedure team)
- Status tracking through full workflow

**Procedure workflow (corrected):**
Order arrives → Auth required? → If yes: assemble packet → submit → await decision → handle denials → THEN request clearance (after auth secured, because clearance is only good for 30 days) → schedule → complete

**Key insight:** Clearance is requested AFTER authorization is approved, not before. This prevents the clearance from expiring while waiting for auth.

#### 1C. Payer Intelligence System (DESIGNED)
- 3-tier auth prediction lookup: Carrier + Group # + Procedure (most specific) → Carrier + Plan Type + Procedure → Carrier + Procedure (broadest)
- System learns from every order processed — team marks "auth required" or "NPCN"
- Payer cards with: submission channels (portal URL, fax #, phone # with menu navigation), team tips, denial pattern analysis, common denial reasons, pre-submission checklists
- Group number from insurance card is the key identifier (different employer groups under the same carrier have different auth rules)

### Phase 2: Patient Record + Front Desk (DESIGNED — awaiting staff feedback)

#### 2A. New Patient Intake Module
File: `LIBS_Intake_Module_Design.docx` (shared with Erika and Gina for feedback)

**Dual-track intake:**
- Track A (self-service): Staff texts patient a link → patient completes on phone → 8-12 min → no staff time needed
- Track B (staff-assisted): Same form, optimized for keyboard entry during phone call → staff enters data → can schedule on the call

**Five-step patient form:**
1. Demographics (name, DOB, phone, email, address, preferred language)
2. Insurance card scan (AI reads front + back → extracts carrier, plan, group #, member ID, copay, payer phones)
3. Insurance confirmation (patient verifies parsed data, enters employer, secondary insurance)
4. Medical history (body map pain assessment, prior surgery, pain meds with drug search, metal implants, recent imaging, WC/NF details if applicable)
5. Referral + preferences (referring doctor, PCP, how heard about us, preferred office, notes)

**WC/NF expanded sections:**
- Workers comp: DOI, injury description, body parts (structured selection), carrier, claim #, WCB #, case manager + phone, employer, attorney
- No-fault: DOA, accident description, body parts, NF carrier, claim #, adjuster + phone, driver/passenger/pedestrian, police report

**Auto-triage engine (runs on both tracks):**
- Insurance eligibility auto-query (in-network/OON, deductible status, copay, referral required)
- OON cost estimate calculation
- Opioid screening: any opioid = flagged (any MME > 0), dangerous combos detected (opioid + benzo, opioid + Soma, "holy trinity"), MAT patients flagged
- WC/NF cases flagged for manual verification

**Medication entry with opioid flagging:**
- Fuzzy drug search ("perkas" finds Percocet)
- Strength and frequency via tappable buttons
- Auto MME calculation with standard conversion factors
- Drug class auto-detection (opioid, benzo, muscle relaxant, gabapentinoid, MAT)
- Flag levels: Informational (yellow), Review recommended (orange), Provider review required (red)
- MAT patient reassurance messaging
- Medications entered once → flow into every subsequent visit note (never retyped)

**WC/NF verification workflow:**
- 7-point verification checklist (case open, PM authorized, body parts confirmed, case manager, IME status, MMI/restrictions, spoke-with audit trail)
- Call logging for multi-attempt verifications (who called, when, what happened)
- Payer intelligence tips integrated (e.g., "Gallagher Bassett: best reached 9-10 AM")
- Body part mismatch detection (patient reports vs. carrier confirms)
- Verification must complete before scheduling

**Scheduling queue:**
- Green (ready to schedule): all checks passed
- Yellow (needs review): opioid flag, MAT, WC body part mismatch, multiple prior providers
- Blue (waiting on external): WC verification pending, incomplete self-service intake
- Incomplete intake tracking with auto-reminders

#### 2B. Practice Owner Oversight Dashboard
- Pipeline metrics: intakes received, scheduled, still in queue, stale (>3 days)
- Time-to-schedule by insurance type
- Referral source conversion rates
- Complete patient activity log (searchable by name) — every touchpoint timestamped with staff member
- "When Dr. Patel calls about his patient" — full audit trail in 10 seconds

#### 2C. Sticky Patient Fields (PLANNED)
- For repeat procedure patients: clearance doctor + phone, allergies, special notes, anesthesia preferences, PMH flags persist from last procedure
- Requires persistent patient record (beyond current free-text name field)

### Phase 3: Clinical Documentation (PLANNED)
- Visit notes (SOAP) with pain-specific templates
- Procedure notes templated by procedure type, pre-filled from booking
- Problem list + HPI builder
- Medication management (active list from intake, MME tracking, UDS results)
- E-prescribing (EPCS certification required)
- Orders + results with lab/imaging interfaces

### Phase 4: Revenue Cycle + Billing (PLANNED)
- Charge capture auto-generated from procedure notes
- Claims submission (837P, CMS-1500, WC C-4, NF NF-3)
- Payment posting + A/R management
- WC/NF billing (NY fee schedule, penalty interest)
- Facility fee management
- Analytics + reporting

### Phase 5: AI + Automation Layer (PLANNED)
- Insurance card OCR (designed, part of Phase 2 intake)
- Auth packet assembly (AI pulls relevant notes, imaging, prior procedures)
- Denial parsing agent (OCR fax → parse reason → match patient → draft appeal)
- Pre-submission documentation checker (reviews against LCD/NCD requirements)
- Clinical note assist (voice-to-note, auto-coding)
- Phone + portal automation (AI navigates phone trees, auto-fills portal forms)

---

## Technical Notes
- Currently React artifacts (.jsx) running in Claude's environment with persistent storage
- Standalone HTML demo version available for sharing (LIBS_Follow_Up_Demo.html — fully self-contained, no CDN dependencies)
- For production: needs HIPAA-compliant hosting
- Regulatory requirements: HIPAA, ONC certification, NY I-STOP, mandatory e-prescribing
- No PHI in prototypes — all test data only

## Architecture Decisions
- All React components defined at module level (outside App) to prevent re-mount issues
- Native HTML checkboxes for reliable click handling
- Form state lives at App level
- Persistent storage via window.storage API (key: libs9)
- Procedure coexistence logic uses named groups (COEXIST, SHOULDER_TRIO, caudalGroup)
- Imaging code auto-selection via useEffect watching procSel

## Files in This Project
1. `libs-follow-up.jsx` — Working follow-up form (v2, current)
2. `LIBS_Intake_Module_Design.docx` — Intake module design doc (for Erika/Gina review)
3. `LIBS_Follow_Up_Demo.html` — Standalone browser demo (for PAs/NPs)
4. `NEW_PATIENT_INTAKE_FORM_2025.doc` — Original paper intake form (reference)
5. `LIBS_Project_Brief.md` — This file (master project spec)
