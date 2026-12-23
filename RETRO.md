# Engineering & Product Retrospective

### 1. What was the most important engineering trade-off made?
**Trade-off**: Enforcing a deterministic client/server mathematical core instead of relying on dynamic LLM cost generation.
**Rationale**: Early LLM cost tools fail user trust because prompting an LLM to calculate step-down token math introduces arithmetic drift, hallucinations, and non-reproducible quotes. We chose a pure TypeScript mathematical engine with 10 unit tests and strict lever precedence. An engineer auditing a $50k/mo bill gets identical, verified cents-on-the-dollar math every single run.

### 2. How did you balance speed against verification?
**Approach**: We timeboxed a 90-minute first-party verification sprint on Day 2 to inspect official documentation for OpenAI, Anthropic, Google, DeepSeek, Mistral, and Groq.
**Outcome**: Unverified models (like Llama 405B with unlisted on-demand prices) were deleted rather than approximated. Sourcing every number before building the UI ensured that every downstream component reflected true billing realities (e.g. Gemini's 32k token minimum cache threshold).

### 3. What surprised you during customer conversations?
**Discovery**: Engineering leads care far more about **Quality Preservation Guardrails** than headline dollar savings.
**Impact**: In our interviews, leads stated that recommending a switch from Claude 3.5 Sonnet to GPT-4o-mini for code generation is an "instant disqualifier" because regression debugging costs 10x more than API savings. This led directly to our **Quality Delta Badge** and **Honest Zero-State**—the calculator refuses to recommend an unsafe downgrade even if it saves 90%.

### 4. How was AI utilized in the development process?
**Disclosure**: AI was used for scaffolding boilerplate schemas, Tailwind layout primitives, and drafting test mock variations. All mathematical logic, sequential lever formulas, and test assertions were authored and audited manually to ensure mathematical purity and prevent double-counting.

### 5. What would you build with two more weeks?
1. **Live Proxy Gateway (Meterline Smart Proxy)**: Drop-in URL replacement that injects `anthropic-beta: prompt-caching-2024-07-25` and routes async requests to OpenAI Batch endpoints automatically.
2. **Automated CI GitHub Action**: A PR check that fails builds if a pull request increases average prompt token consumption above a defined monthly spend threshold.
3. **Automated Price Watcher Cron**: Daily web-scraper checking first-party pricing documentation for rate drops with instant email triggers.
