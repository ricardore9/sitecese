# Audit Plan: Authentication & Access Systems (audit-auth-access.md)

## 📌 Overview
**Goal:** Perform a comprehensive audit and fix intermittent issues in login, access control, and reading plan progress synchronization.
**Context:** Users report inconsistent loading of plan stages, partial data loads, and regressions during fixes.

## 🏗️ Project Type: WEB
- **Tech Stack:** Next.js (App Router), PHP (PDO), MySQL, LocalStorage (Auth & Fallback).

## 🎯 Success Criteria
- [ ] 100% consistent login behavior on both `/admin` and `/pv`.
- [ ] Reading plan progress (`dia_atual`, `capitulo`) loads correctly every time.
- [ ] No race conditions between `localStorage` and API data synchronization.
- [ ] Regression tests implemented to prevent future breaks.

## 🗺️ File Structure & Affected Areas
- **Backend (PHP):**
  - `public/api/auth.php` (Token logic)
  - `public/api/login.php` (Auth entry)
  - `public/api/pv/leitura.php` (Main progress API)
  - `public/api/pv/planos.php` (Plan management)
- **Frontend (Next.js):**
  - `app/pv/page.tsx` (Dashboard state)
  - `app/pv/biblia/page.tsx` (Reading sync)
  - `app/pv/planos/page.tsx` (Plan selection)
  - `components/admin/AdminGuard.tsx` (Access gate)

---

## 🛠️ Task Breakdown

### Phase 1: Diagnosis & Exploration (ANALYSIS)
| ID | Task | Agent | Skills | Priority | Dependencies |
|----|------|-------|--------|----------|--------------|
| 1.1 | **Deep Codebase Mapping:** Map all auth and progress sync entry points. | `explorer-agent` | clean-code | P0 | None |
| 1.2 | **Root Cause Analysis:** Use test account (`carinaholmo@gmail.com`) to reproduce intermittent loading and partial data issues. | `debugger` | systematic-debugging | P0 | 1.1 |

### Phase 2: Security & Backend Audit (SOLUTIONING)
| ID | Task | Agent | Skills | Priority | Dependencies |
|----|------|-------|--------|----------|--------------|
| 2.1 | **Auth Logic Review:** Audit `auth.php` for token expiration, validation errors, and session handling. | `security-auditor` | vulnerability-scanner | P1 | 1.2 |
| 2.2 | **API Consistency Fix:** Ensure `leitura.php` and `planos.php` return identical user/plan structures. | `backend-specialist` | api-patterns | P1 | 2.1 |
| 2.3 | **DB State Audit:** Check for inconsistent records in `pv_usuario_planos_ativos` that cause logic breaks. | `database-architect` | database-design | P1 | 2.2 |

### Phase 3: Frontend Synchronization (SOLUTIONING)
| ID | Task | Agent | Skills | Priority | Dependencies |
|----|------|-------|--------|----------|--------------|
| 3.1 | **State Hydration Audit:** Fix the "partial load" issue by ensuring `localStorage` and API data merge properly. | `frontend-specialist` | react-best-practices | P1 | 1.2 |
| 3.2 | **Race Condition Elimination:** Implement robust loading states and effect dependencies to prevent UI flickering/resetting. | `frontend-specialist` | clean-code | P1 | 3.1 |

### Phase 4: Implementation & Hardening (IMPLEMENTATION)
| ID | Task | Agent | Skills | Priority | Dependencies |
|----|------|-------|--------|----------|--------------|
| 4.1 | **Implement Fixes:** Apply backend and frontend changes. | `backend-specialist`, `frontend-specialist` | clean-code | P1 | Phase 2, Phase 3 |
| 4.2 | **Regression Tests:** Create Playwright/Vitest scenarios for login and progress advancement. | `test-engineer` | webapp-testing | P2 | 4.1 |

---

## 🧪 Phase X: Final Verification

- [ ] **Auth Check:** Login/Logout works without errors.
- [ ] **Sync Check:** Plan progress persists correctly after page refresh.
- [ ] **Security Scan:** `python .agent/skills/vulnerability-scanner/scripts/security_scan.py .`
- [ ] **Build Check:** `npm run build`
- [ ] **Manual Test:** Log in with `carinaholmo@gmail.com` and advance 1 chapter. Verify Dashboard and Plans screen.

## ✅ PHASE X COMPLETE
- Status: ⏳ Pending
- Date: [2026-05-14]
