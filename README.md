# LIBS Practice Management Platform

Custom EMR and practice management system for **Long Island Brain & Spine** — an interventional pain management practice.

Built to replace Athena by matching how the staff actually works, not forcing generic workflows.

## Modules

| Module | File | Status |
|--------|------|--------|
| Follow-Up Plan | `src/libs-follow-up.jsx` | ✅ Built (v2) |
| Follow-Up Demo | `src/LIBS_Follow_Up_Demo.html` | ✅ Standalone demo |
| Intake (Track B) | `src/libs-intake.jsx` | ✅ Built (v1) |
| Scheduler | `src/libs-scheduler.jsx` | ✅ Built |
| H&P Notes | `src/libs-hp.jsx` | ✅ Built |
| Procedure Dept Queue | — | 📐 Designed |
| Oversight Dashboard | — | 📐 Designed |

## Project Docs

- `docs/LIBS_Project_Brief.md` — Master spec and architecture
- `docs/LIBS_Procedure_Dept_Workflow.md` — Procedure department workflow design

## Tech Stack (Current)

- React (JSX artifacts in Claude environment)
- Persistent storage via `window.storage` API
- Standalone HTML demo for sharing with staff

## Tech Stack (Production — Planned)

- HIPAA-compliant hosting
- Role-based authentication
- Persistent patient database
- Stedi clearinghouse for insurance eligibility (270/271 EDI)

## Locations

- **Offices:** West Islip, Smithtown, Bellmore
- **Facilities:** Good Samaritan Hospital HOPD, Babylon
- **Imaging:** ZP, Lenox, CHS, Standup, Northwell
