# BUILD_LOG

## Day 1 — 2026-12-20
- Hours worked: 0
- Reason: Project setup and architectural research on cost engine constraints.

## Day 2 — 2026-12-21
- Hours worked: 5
- Shipped:
  - Repository baseline with strict TypeScript, Tailwind CSS, and GitHub Actions CI.
  - Deployed to Vercel production URL.
  - Verified 14 model rates across 6 providers against first-party documentation with Artificial Analysis indices (`PRICING_SOURCES.md`, `MODEL_TIERS.md`).
  - Ported deterministic cost engine with segments, ordered levers, tolerance-based quality floors, and honest zeros.
  - 10 unit tests passing in Vitest covering all core invariants.
- Evidence:
  - Live URL: https://llm-cost-optimizer.vercel.app
  - All 10 Vitest tests green.

## Day 3 — 2026-12-22
- Shipped:
  - Multi-line workload form with local draft persistence via `useSyncExternalStore`.
  - Headline savings trio, per-line A/B comparison with risk bands, SVG lever waterfall, top alternatives, and CTA routing branches.