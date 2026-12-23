# Model Tiers & Quality Floor Methodology

## 1. Quality Scoring Foundation
Model intelligence ratings are calibrated against the standardized **Artificial Analysis Intelligence Index** (0–100 scale), backed by **SWE-bench Verified** pass rates for coding tasks.

| Model ID | Provider | Quality Score | SWE-bench Verified | Recommended Task Types |
| :--- | :--- | :--- | :--- | :--- |
| `o1` | OpenAI | 96 | 48.9% | Complex reasoning, competitive math, system architecture |
| `deepseek-reasoner-r1` | DeepSeek | 92 | 49.2% | Autonomous engineering, deep logical deductions |
| `claude-3-5-sonnet` | Anthropic | 91 | 49.0% | Software engineering, full-stack generation, structured analysis |
| `gpt-4o` | OpenAI | 89 | 33.2% | Multimodal orchestration, general agent workflows |
| `gemini-1.5-pro` | Google | 86 | 37.5% | Long-context document analysis (up to 2M tokens), multimodal extraction |
| `o1-mini` | OpenAI | 85 | 41.6% | High-volume code parsing, math reasoning |
| `mistral-large-2411` | Mistral | 84 | 35.0% | European data sovereignty, multi-lingual extraction |
| `deepseek-chat-v3` | DeepSeek | 82 | 42.0% | High-volume coding, chat agents, general summarization |
| `llama-3.3-70b-versatile`| Groq | 80 | 38.0% | Sub-second latency interactive chat, classification |
| `claude-3-5-haiku` | Anthropic | 77 | 40.6% | Ultra-fast data enrichment, tool orchestration |
| `gpt-4o-mini` | OpenAI | 74 | 20.0% | High-volume summarization, sentiment scoring, metadata tagging |
| `gemini-1.5-flash` | Google | 72 | 26.0% | Real-time high-throughput multimodal pipelines |
| `mistral-small-2409` | Mistral | 71 | 22.0% | Cost-sensitive lightweight classification |
| `llama-3.1-8b-instant` | Groq | 61 | 18.0% | Micro-latency deterministic intent classification |

---

## 2. Deterministic Quality Floor Formula

$$\text{QualityFloor} = \max(20, \text{CurrentModelScore} - \Delta_{\text{tolerance}})$$

Where $\Delta_{\text{tolerance}}$ is strictly governed by user risk tolerance:
- **Strict**: $\Delta = 2$ (Zero noticeable regression; allows only lateral moves or tiny drops)
- **Balanced**: $\Delta = 7$ (Permits step-down to next-tier workhorse models with proven parity)
- **Cost-First**: $\Delta = 12$ (Permits aggressive downsizing to lightweight SLMs)

---

## 3. Risk Band Definitions

| Delta ($\Delta = \text{Target} - \text{Current}$) | Risk Band | Badge Color | User Implication |
| :--- | :--- | :--- | :--- |
| $\Delta \ge 0$ | `None` | Slate | Equal or superior benchmark capability |
| $-2 \le \Delta < 0$ | `Low` | Emerald | Within standard evaluation variance (<2% SWE-bench drop) |
| $-7 \le \Delta < -2$ | `Medium` | Amber | Noticeable for edge-case reasoning; requires prompt evaluation |
| $\Delta < -7$ | `High` | Rose | Blocked unless Cost-First mode is explicitly chosen |
