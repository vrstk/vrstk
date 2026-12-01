# VRSTK WORK — next development milestone

Date: 2026-12-01. Based on current main source and tests/WORK-RELIABILITY-ACCEPTANCE.md.

## Current gate: WORK 0.6.5 reliability

Latest main CI and deployment passed (46599656734, 46599654569). This confirms the tested main snapshot, not independent security review or actual Android PWA acceptance. Preserve the existing origin, storage keys, formats and user records. Before updating on a physical device, export a backup externally, close old WORK tabs, then verify update and normal use. Device acceptance remains open. See ../tests/WORK-RELIABILITY-ACCEPTANCE.md for storage and cryptography limitations.

## Next milestone: 0.7.0 WEB COMPLETE

Current work-finance.js supports advance, payment and deduction. summarize() subtracts deductions from gross accrual, then subtracts advances/payments to determine outstanding pay. It does not separately model travel expenses or reimbursements.

Proposed design (not yet implemented or approved as accounting policy):
- Distinguish earned gross wages, deductions, wage payments, expense reimbursement entitlement, reimbursement received and actual personal expense outlays. A reimbursement is not wage income; an expense outlay is not a payroll deduction.
- Keep existing payment-month and currency isolation. Preserve historical totals for all legacy records. Define explicit units and date attribution; avoid automatic tax or legal classification.
- Extend validation, backups/import, reports and exports together. Test legacy data round trips and mixed scenarios, precision, invalid input, no double counting and storage guard behavior before release.
- Present separate wage and reimbursement balances; display personal expenses separately. Do not mix currencies or claim a legally correct payslip.

After reliable web acceptance, scope a standalone Android product with data portability and signing strategy. Do not publish fictitious APKs. MASTER, TOOLS, CHECK and CLOUD remain future concepts.

No source or storage schema changes in this planning update.

## Update: WORK 0.7.0 / 0.7.1

0.7.0 merged in 68eae185; main QA 46602209998 and Pages 46602207947 succeeded. 0.7.1 proposes cumulative recorded balances with confirmed prior wages, explicit forecast/exclusion notes, and independent reimbursements. No automatic transfer entries or schema migration. Exported reports remain monthly in this increment. Physical Android acceptance still open.
