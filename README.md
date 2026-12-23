# Deterministic LLM Cost Optimizer

A deterministic, first-party verified cost optimization engine for OpenAI, Anthropic, Google Gemini, DeepSeek, Mistral, and Groq inference workloads.

🔗 **Live Deployment:** [https://llm-cost-optimizer.vercel.app](https://llm-cost-optimizer.vercel.app)  
📊 **Repository:** [https://github.com/devgankirti44/llm-cost-optimizer](https://github.com/devgankirti44/llm-cost-optimizer)

---

## Key Capabilities

- **Ordered Sequential Levers:** Calculates non-overlapping savings across Model Right-Sizing, Fast-Tier Traffic Routing, 24hr Batch APIs, Prefix Prompt Caching, and Volume Commitments.
- **Quality Preservation Floors:** Calibrated against the Artificial Analysis Intelligence Index and SWE-bench Verified to guarantee safe recommendations without output degradation.
- **Honest Zero-State:** Transparently identifies workloads that are already optimal or too small (<$50/mo) to justify architectural overhead.
- **Plain-English AI Intake:** Parses unstructured architecture descriptions into structured form inputs with edge rate limiting (10 req/min/IP), a 1,200-character cap, and zero-dependency regex fallback.
- **Client-First Persistence:** Automatically persists workload drafts across browser reloads via `useSyncExternalStore` without requiring a database.

---

## 5 Core Architectural Decisions

1. **Pure Deterministic Calculation Engine:** All pricing and discount calculations are executed as pure, synchronous TypeScript functions with zero LLM math hallucinations.
2. **Sequential Cost Slicing:** Levers execute in strict priority order (Right-Sizing $\to$ Fast-Tier $\to$ Batch $\to$ Cache $\to$ Volume Commit). Batch discounts apply only to deferrable traffic; prompt caching applies only to the synchronous remainder.
3. **Quality Tolerances as Mathematical Bounds:** Quality floors are enforced as $\text{Floor} = \max(20, \text{Score} - \Delta)$, preventing catastrophic downgrades under Strict ($-2$), Balanced ($-7$), or Cost-First ($-12$) tolerances.
4. **Client-First Draft Hydration:** Workload drafts sync directly with `localStorage` via a custom external store listener, avoiding server hydration mismatches and database overhead.
5. **Resilient AI Intake Fallback:** The intake API automatically falls back to deterministic regex pattern matching if the LLM provider fails, times out, or exceeds rate limits.

---

## Local Development Quickstart

```bash
# 1. Clone repository
git clone https://github.com/devgankirti44/llm-cost-optimizer.git
cd llm-cost-optimizer

# 2. Install dependencies
pnpm install

# 3. Run unit test suite (10/10 passing)
pnpm test

# 4. Typecheck and lint
pnpm typecheck
pnpm lint

# 5. Start development server
pnpm dev
