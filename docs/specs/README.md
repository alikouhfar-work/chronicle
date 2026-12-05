# Specs — the plan of record

Constitution Article IX.1 requires requirements to be read and validated in
`docs/specs/` before code is written. This directory is that entry point for
Chronicle. It is deliberately an index rather than a second set of documents:
this project keeps one plan of record, and duplicating it here would create two
sources of truth that drift.

**Read in this order before changing code:**

1. [`../execution-plan.md`](../execution-plan.md) — phases 0–6, with Phase 0
   decisions locked at the top. Do not relitigate encryption scope, S3, notes
   tables, the standalone rewatch counter, or strict layout without asking.
2. [`../remediation-plan.md`](../remediation-plan.md) — work packages WP-01…WP-nn
   with phases, decision gates, effort and definition-of-done. Sequencing lives
   here.
3. [`../gap-analysis.md`](../gap-analysis.md) — open risks, severity-tagged with
   `file:line` evidence. Open product questions are answered **inline** under each
   numbered item; re-read them before treating a decision as open, and mirror an
   answer into the plan's Decisions table with its consequence before acting.
4. [`../design-system.md`](../design-system.md) — the styling contract: tokens,
   the two-layer rule, retired aliases, per-substrate contrast ratios.
5. [`../page-alignment-plan.md`](../page-alignment-plan.md) — route-shell phases
   (all five complete).

## Rules that come from Article IX

- **Atomic execution.** Make incremental, minimal updates. Do not create
  unrequested files or premature abstractions.
- **Destructive action safety.** Confirm before refactoring or removing core
  infrastructure. A data-rewriting migration is rehearsed on a dump-restored copy
  and presented with evidence before it touches the dev database.
- **Transparent diagnostics.** Show concise error detail and the targeted fix when
  a build, lint or type check fails.

## Where behaviour is specified

| Concern | Authority |
| --- | --- |
| Architecture, layering, barrels | `src/architecture.test.ts` (the test *is* the spec) |
| Design tokens and usage | `src/app/globals.css` + `docs/design-system.md`, enforced by `src/design.test.ts` |
| Page shell and headings | `src/pageContract.test.ts` |
| Route ranks | `scripts/auditPages.mjs` (`npm run design:audit`) |
| Data model and constraints | `prisma/schema.prisma` + `prisma/migrations/` |
| Domain invariants | the owning feature's `lib/*.test.ts` |

When a document and a test disagree, the test wins — it runs. Fix the document.
