# RETROSPECTIVE (RETRO.md)

### 1. What surprised you about the pricing data?
Prompt caching minimum prefix thresholds vary wildly between providers: Anthropic and OpenAI allow 1,024 token minimums, whereas Google Gemini requires a massive 32,768 token prefix before caching discounts activate. DeepSeek provides extreme baseline pricing without requiring batch commitments.

### 2. What was the hardest invariant to enforce in the engine?
Preventing double-counting across the Batch API and Prompt Caching levers. If 40% of traffic is deferrable and sent to Batch, prompt caching discounts can only apply to the 60% synchronous remainder.

### 3. What trade-offs did you make in the UI?
We prioritized an immediate SVG bar waterfall and per-line alternative cards over a complex multi-step wizard. Users want to see numbers change instantly when dragging token sliders.

### 4. How does the system handle AI failure?
The natural language intake endpoint implements a layered safety pipeline: rate limiting, length caps (1,200 chars), token spend bounds, and a deterministic regex fallback that guarantees a valid workload even if LLM APIs time out.

### 5. What would you build with two more weeks?
Live proxy integration (Meterline edge worker) that dynamically intercepts API keys, checks incoming prompt hashes against Redis cache tables, and automatically routes background jobs to batch endpoints.