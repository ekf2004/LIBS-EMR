# LIBS Procedure Department Workflow — Design Document

## Status: DESIGNED — Pending validation from Donna (procedure dept manager) and Nakia (auth specialist)

---

## Overview

The procedure department receives orders from the follow-up form after a provider books a facility procedure. Their job is to get the patient from "procedure ordered" to "procedure completed" — which involves authorization, clearance, scheduling, and managing denials. This document describes the complete workflow, inbox design, and supporting systems.

## Team

- **Donna** — Procedure department manager (oversees the team, makes complex decisions)
- **Nakia** — Authorization specialist (calls payers, submits auths, manages denials)
- **Additional staff** — 3+ people total on the procedure team
- With multiple people, every order needs a clear "assigned to" to prevent duplication or dropped tasks

---

## Procedure Workflow State Machine

### Critical Workflow Insight: Clearance Comes AFTER Authorization

Medical clearance (cardiac, pulmonary, etc.) is only valid for 30 days. Authorization can take weeks, especially with denials and appeals. If clearance is obtained first, it may expire before auth is approved. Therefore:

**Correct sequence:** Order arrives → Auth process → Auth approved → THEN request clearance → Schedule

### Complete State Flow

```
ORDER ARRIVES IN QUEUE
        |
        v
  AUTH REQUIRED FOR THIS PAYER?  ----NO----> CLEARANCE NEEDED? --NO--> SCHEDULE
  (check by insurance + procedure)                    |
        |                                            YES
       YES                                            |
        |                                     Request clearance
        v                                     (30-day window safe
  ASSEMBLE AUTH PACKET                         because no auth delay)
  (notes, imaging, prior Tx)                          |
        |                                        Cleared
        v                                            |
  SUBMIT TO PAYER                                SCHEDULE
  (portal / fax / phone)
        |
        v
  AWAITING PAYER DECISION
  (track turnaround / follow up)
        |
        +----APPROVED----> CLEARANCE NEEDED? --NO--> SCHEDULE
        |                         |
        |                        YES
        |                         |
        |                  Request clearance
        |                  (NOW safe — auth secured)
        |                         |
        |                     Cleared → SCHEDULE
        |
       DENIED
        |
        v
  PARSE DENIAL REASON
  (clinical? admin? peer-to-peer?)
        |
        +----Clinical gap----> SEND TO PROVIDER FOR ADDENDUM
        |                              |
        |                        Addendum returned
        |                              |
        |                      RESUBMIT WITH ADDENDUM → back to AWAITING
        |
        +----Peer-to-peer----> MD CALLS PAYER MD → back to AWAITING
        |
        +----Admin/resubmit----> RESUBMIT → back to AWAITING
        |
        v
  PROCEDURE SCHEDULED
  (notify patient + book follow-up)
        |
        v
  PROCEDURE COMPLETED
```

---

## Procedure Department Inbox Design

### Summary Metric Cards (top of screen)

| Card | Color | What it counts |
|------|-------|---------------|
| Needs action now | Red | Denials to review, P2P calls needed, overdue follow-ups, addendums ready to resubmit |
| Waiting on external | Yellow | Auth submissions awaiting payer decision, addendums out to provider, clearance pending |
| Ready to work | Blue | New orders needing triage, packets to assemble, ready to submit |
| Ready to schedule | Green | Auth approved (or no auth needed), clearance obtained (or not needed) |

### Filter Buttons
- All
- My orders (filtered to logged-in user)
- Unassigned (orders nobody has claimed)
- URGENT only

### Queue Rows

Each row in the inbox shows:
- **Patient name** with insurance and office
- **Procedure** (full name with levels and side)
- **Status description** (e.g., "Auth submitted — day 6 of ~14" or "Denial received — needs review")
- **Assigned to** (team member initials badge)
- **Time in queue** (how long since last status change)
- **URGENT badge** (if timing was set to urgent on the follow-up form, always pinned to top of red tier)

### Tier Sorting (top to bottom)

**Red — Needs action now:**
- URGENT orders (always on top)
- Denial received — needs review
- Auth follow-up overdue (submitted X days ago, exceeds expected turnaround)
- Peer-to-peer requested — MD needs to call
- Addendum returned from provider — ready to resubmit
- Clearance overdue

**Yellow — Waiting on external:**
- Auth submitted to payer — day X of ~Y (with expected turnaround)
- Sent to provider for addendum (with days waiting)
- Clearance requested — awaiting response
- Peer-to-peer scheduled

**Blue — Ready to work:**
- New orders needing triage (does this need auth?)
- Auth needed — packet to assemble
- Ready to submit to payer
- "New" badge on unprocessed orders

**Green — Ready to schedule:**
- Auth approved — needs clearance, then schedule
- Auth approved — no clearance needed, schedule now
- No auth needed — needs clearance, then schedule
- No auth needed — no clearance needed, schedule now

---

## Order Detail View

When clicking a row in the inbox, the full order detail shows:

### Patient Header
- Full name, DOB (with calculated age)
- Insurance with member ID
- Office location, ordering provider, order date
- Assignment badge, order number

### Procedure Card
- Complete procedure name (not abbreviated)
- Levels, side, bilateral staging plan
- Diagnosis codes (ICD-10) and CPT codes
- Target facility (GSH vs Babylon)
- Timing preference (next available / urgent / when patient calls)

### Clinical Details
- Allergies (NKDA, IV dye, chloraprep, ABX allergy with specifics, misc)
- Anesthesia preference (no sed, possible no sed, needs good sed, Benadryl, Zofran)
- PMH flags (DM, CAD, high BMI, renal, liver)
- Equipment/rep needed (Cooled, MDT, RFA, Relievant, etc.)
- Anticoag holds (which medication, hold time)
- GLP-1 stop status
- Clearance requirement and status (with doctor name + phone if previously entered)
- PST requirement
- Orders (ABX, Gadivist, GLU, SYNVISC, BOTOX)
- Special notes from provider

### Denial Alert (when applicable)
- Red banner with full denial reason text
- Denial reference number
- Date received and source (fax/portal/phone)

### Authorization Timeline
- Reverse chronological log of every status change
- Each entry: what happened, when, who did it
- Packet contents logged at submission (which notes, imaging reports, etc.)
- Denial reasons captured verbatim
- Reference/confirmation numbers recorded

### Follow-up Scheduling
- Follow-up timing (X weeks post-procedure)
- Provider preference (NP OK vs must be MD)
- Visit type and office location

### Action Buttons (contextual to current state)
- For new orders: "Auth needed" / "No auth needed (NPCN)"
- For auth needed: "Assemble packet" / "Submit to payer"
- For denials: "Send to provider for addendum" / "Request peer-to-peer" / "Resubmit auth"
- For approved: "Request clearance" / "Schedule procedure"
- Always available: "Log note" / "Reassign" / "Cancel order"

### Internal Notes
- Threaded notes with timestamps and author
- Free text entry for logging phone calls, decisions, carrier instructions
- E.g., "Called Aetna, they said the MBB records we sent only showed 1 series. Need Dr. F to add addendum."

---

## Payer Intelligence System

### Auth Prediction Engine (3-tier lookup)

When a procedure is booked with a specific insurance, the system predicts whether auth will be required:

**Level 1: Carrier + Group Number + Procedure CPT** (highest confidence)
- "Aetna, Group #12345, Lumbar RFA = NPCN every time (6 of 6 cases)"
- Group number maps to a specific employer's specific plan

**Level 2: Carrier + Plan Type + Procedure CPT** (medium confidence)
- "Aetna POS plans + Lumbar RFA = auth needed 64% of the time"

**Level 3: Carrier + Procedure CPT** (lowest confidence)
- "All Aetna + Lumbar RFA = auth needed 71% of the time"

The system uses the most specific level with sufficient data. Shows which level it's using so the provider/staff knows how much to trust it.

**Confidence thresholds:**
- 1-2 prior cases = Unknown (yellow) — "check required"
- 3-7 prior cases = Likely (light indicator)
- 8+ prior cases = Confident (solid indicator)

**Known rules (seeded at launch):**
- NYSHIP = never requires precert for pain procedures
- Fidelis = always requires precert
- Medicare = LCD-based (generally no precert for most pain procedures)
- Workers Comp / No-Fault = always requires auth

**How it learns:** Every time the procedure team marks an order as "auth required" or "NPCN," the system records that carrier + group # + procedure combination. Over months, the system builds a comprehensive lookup table from real practice data.

**Provider-facing indicator:** Shows during the visit in the procedure booking modal. Provider can tell the patient "your insurance typically requires authorization, expect 2-4 weeks" or "your plan doesn't usually need auth, we should be able to get you in within 1-2 weeks."

### Payer Intelligence Card

Each payer/carrier has a card accessible from the order detail view and as a standalone reference:

**Header:** Carrier name, plan, group #, employer name

**Stats:** NPCN rate, avg auth turnaround, denial rate, appeal success rate, total cases

**How to submit auth:**
- Primary method (e.g., "Availity portal — Login: LIBS_Auth_01, Path: Authorizations > New request > Professional")
- Alternative: Fax number with cover sheet template reference
- Phone: Number with menu navigation ("press 1, then 3, then 2, say 'precertification'") and avg hold time

**Team tips:** Staff-entered advice learned from experience
- E.g., "Use 'clinical review' option on Availity, not 'standard.' Standard goes to auto-adjudication which denies RFA almost every time."
- E.g., "If portal submission gets no response after 7 business days, call and reference the portal submission ID."
- Tips attributed to the staff member and dated

**Auth history by procedure (this group):** Shows NPCN vs auth required for each procedure type

**Common denial reasons (all plans for this carrier):** Bar chart with percentages
- E.g., "55% — Insufficient conservative Tx documentation"
- "25% — Missing diagnostic imaging"
- "15% — Requires peer-to-peer"
- "5% — Administrative"

**Pre-submission checklist (learned from denials):**
- E.g., for Aetna: "Document at least 3 months of conservative treatment with dates; include full radiology reports not just orders; for RFA must show 2 prior MBB series with >50% relief; pain scores at each visit (Aetna specifically looks for VAS/NRS)"

**Appeal information:**
- Peer-to-peer phone number and extension, deadline for requesting P2P
- Written appeal fax number
- Tips (e.g., "Ask specifically for the pain management medical director — general reviewers almost always uphold")

---

## Insurance Card Scanning and Data Flow

### How it works
- Patient or staff takes photo of insurance card (front + back)
- AI vision model reads and extracts: carrier, plan name, group #, member ID, plan type, copay, payer phone numbers, claims address, payer ID (EDI), RxBIN
- Data shown to patient/staff for confirmation before saving
- Compared against existing record to detect insurance changes

### Why group number matters
- Two patients can both have "Aetna" but completely different auth rules
- Aetna Group #12345 (large municipal employer, self-funded) = NPCN for everything
- Aetna Group #67890 (small business HMO) = auth required for everything
- Group number is the key that makes the auth prediction engine accurate

### Insurance change detection
- Card scanned at every visit
- System compares against what's on file
- Flags changes: new group # (new employer), new copay (plan renewal), new carrier entirely
- Front desk resolves before visit starts

---

## Data Flow: How Procedure Orders Connect to Everything

```
PROVIDER FILLS OUT FOLLOW-UP FORM
        |
        v
  Procedure selected (with levels, side, facility, timing)
  Clinical details captured (allergies, anesthesia, PMH, equipment, anticoag, clearance)
        |
        v
  ORDER HITS PROCEDURE DEPT QUEUE
        |
        +---> Auth prediction engine checks: carrier + group # + procedure → NPCN or auth likely?
        |
        +---> Payer intelligence card loads: submission method, tips, denial patterns
        |
        +---> Patient record provides: prior procedure history, pain scores, imaging dates
        |     (This data feeds into the auth packet when assembled)
        |
        v
  PROCEDURE TEAM WORKS THE ORDER
  (auth, denials, clearance, scheduling)
        |
        v
  PROCEDURE COMPLETED
        |
        +---> Auth outcome logged → feeds back into prediction engine (system learns)
        +---> Denial reason logged → feeds into payer denial pattern analysis
        +---> Turnaround time logged → feeds into payer performance metrics
        +---> Procedure outcome → feeds into patient's treatment history (for future auth packets)
```

---

## Open Questions (for Donna and Nakia)

1. Does the workflow state machine above match how you actually work? What's different?
2. When a new procedure order arrives, what's the first thing you do? Is there a triage step we're missing?
3. How do you currently track what's been submitted vs. what's waiting? Spreadsheet? Memory? Paper?
4. When you assemble an auth packet, what documents do you pull together? Where do you find them?
5. How long does a typical auth take for your most common payers? (Aetna, BCBS, Cigna, UHC, WC carriers)
6. What are the most common denial reasons you see? Do certain payers deny for specific reasons more than others?
7. When you need a peer-to-peer, how does that get coordinated with Dr. Fanaee? Is there a process or is it ad hoc?
8. For the clearance step — who do you call? The patient's PCP? Cardiologist directly? Does the patient sometimes handle this themselves?
9. What are the biggest time-wasters in your current workflow?
10. If you could have one thing automated or made easier, what would it be?
