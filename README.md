# Deterministic LLM Cost Optimizer

A deterministic, first-party verified cost optimization engine for OpenAI, Anthropic, Gemini, DeepSeek, Mistral, and Groq inference workloads.

🔗 **Live Deployment**: [https://llm-cost-optimizer.vercel.app](https://llm-cost-optimizer.vercel.app)  
📊 **Repository**: [https://github.com/devgankirti44/llm-cost-optimizer](https://github.com/devgankirti44/llm-cost-optimizer)

---

## Key Capabilities

1. **Ordered Sequential Levers**: Calculates non-overlapping savings across Model Right-Sizing, Fast-Tier Traffic Routing, 24hr Batch APIs, Prefix Prompt Caching, and Volume Commitments.
2. **Quality Preservation Floors**: Calibrated against the Artificial Analysis Intelligence Index to guarantee safe recommendations without output degradation.
3. **Honest Zero-State**: Transparently identifies workloads that are already optimal or too small (<$50/mo) to justify architectural overhead.
4. **Plain-English AI Intake**: Parse complex architecture descriptions into structured form inputs with edge rate limiting and zero-dependency regex fallback.

---

## 5 Core Architectural Decisions

1. **Pure Deterministic Engine**: The pricing math is executed with zero LLM hallucinations in pure TypeScript.
2. **Sequential Cost Slicing**: Batch discounts apply only to deferrable traffic; prompt caching applies only to the synchronous remainder.
3. **Quality Tolerances as Mathematical Bounds**: Floor is computed as $\max(20, \text{Score} - \Delta)$, preventing catastrophic downgrades.
4. **Client-First Persistence**: Drafts persist locally via `useSyncExternalStore` without database dependencies.
5. **Universal Fallback Architecture**: The natural language intake falls back to regex matching if LLM parsing times out.

---

## Local Development Quickstart

```bash
# 1. Install dependencies
pnpm install

# 2. Run unit tests
pnpm test

# 3. Typecheck
pnpm typecheck

# 4. Start development server
pnpm dev
```

---

## Documentation Suite

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Mathematical engine specification & flow
- [RETRO.md](./RETRO.md) — 5-question engineering retrospective
- [PRICING_SOURCES.md](./PRICING_SOURCES.md) — 14 first-party verified pricing rows
- [MODEL_TIERS.md](./MODEL_TIERS.md) — Benchmark scores & quality floor tolerance
- [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) — 3 engineering lead interviews
- [GTM.md](./GTM.md) — Go-to-market strategy & funnel
- [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) — Cost per report & proxy LTV model
- [METRICS.md](./METRICS.md) — North Star and activation funnel
- [PROMPTS.md](./PROMPTS.md) — AI intake prompt & safety caps
- [BUILD_LOG.md](./BUILD_LOG.md) — 6-day engineering log
- [TESTS.md](./TESTS.md) — Vitest test evidence
