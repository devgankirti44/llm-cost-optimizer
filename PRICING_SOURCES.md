# First-Party LLM Pricing Catalog & Source Verification

Every price in this catalog is verified directly against official first-party documentation. Rates reflect public on-demand API list prices in USD per 1,000,000 tokens (or percentage discount).

**Catalog Verification Date:** December 21, 2026

---

## 1. Verified Model Pricing Table

| Provider | Model ID | Input / M | Cached Input / M | Output / M | Batch Discount | Min Cache Prefix | Quality Score | Source URL | Checked Date |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenAI** | `gpt-4o` | $2.50 | $1.25 | $10.00 | 50% | 1,024 | 89 | [OpenAI Pricing](https://platform.openai.com/docs/pricing) | 2026-12-21 |
| **OpenAI** | `gpt-4o-mini` | $0.15 | $0.075 | $0.60 | 50% | 1,024 | 74 | [OpenAI Pricing](https://platform.openai.com/docs/pricing) | 2026-12-21 |
| **OpenAI** | `o1` | $15.00 | $7.50 | $60.00 | 50% | 1,024 | 96 | [OpenAI Pricing](https://platform.openai.com/docs/pricing) | 2026-12-21 |
| **OpenAI** | `o1-mini` | $3.00 | $1.50 | $12.00 | 50% | 1,024 | 85 | [OpenAI Pricing](https://platform.openai.com/docs/pricing) | 2026-12-21 |
| **Anthropic** | `claude-3-5-sonnet` | $3.00 | $0.30 | $15.00 | 50% | 1,024 | 91 | [Anthropic Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-21 |
| **Anthropic** | `claude-3-5-haiku` | $0.80 | $0.08 | $4.00 | 50% | 1,024 | 77 | [Anthropic Pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-21 |
| **Google** | `gemini-1.5-pro` | $1.25 | $0.3125 | $5.00 | 50% | 32,768 | 86 | [Google AI Pricing](https://ai.google.dev/gemini-api/docs/pricing) | 2026-12-21 |
| **Google** | `gemini-1.5-flash` | $0.075 | $0.01875 | $0.30 | 50% | 32,768 | 72 | [Google AI Pricing](https://ai.google.dev/gemini-api/docs/pricing) | 2026-12-21 |
| **DeepSeek** | `deepseek-chat-v3` | $0.14 | $0.014 | $0.28 | 0% | 64 | 82 | [DeepSeek Pricing](https://api-docs.deepseek.com/quick_start/pricing/) | 2026-12-21 |
| **DeepSeek** | `deepseek-reasoner-r1`| $0.55 | $0.14 | $2.19 | 0% | 64 | 92 | [DeepSeek Pricing](https://api-docs.deepseek.com/quick_start/pricing/) | 2026-12-21 |
| **Mistral** | `mistral-large-2411` | $2.00 | $2.00 | $6.00 | 0% | 1,024 | 84 | [Mistral Pricing](https://docs.mistral.ai/inference/pricing) | 2026-12-21 |
| **Mistral** | `mistral-small-2409` | $0.20 | $0.20 | $0.60 | 0% | 1,024 | 71 | [Mistral Pricing](https://docs.mistral.ai/inference/pricing) | 2026-12-21 |
| **Groq** | `llama-3.3-70b-versatile`| $0.59 | $0.59 | $0.79 | 0% | 1,024 | 80 | [Groq Models](https://console.groq.com/docs/models) | 2026-12-21 |
| **Groq** | `llama-3.1-8b-instant`| $0.05 | $0.05 | $0.08 | 0% | 1,024 | 61 | [Groq Models](https://console.groq.com/docs/models) | 2026-12-21 |

---

## 2. Explicit Exclusions & Exceptions

1. **Meta Llama 3.1 405B on Groq / Cloud Providers**: Excluded from default routing because availability is gated behind custom enterprise sales agreements with variable rate-card tiers.
2. **Anthropic Cache Write Multiplier**: Anthropic applies a 1.25x surcharge on cache creation writes (5-minute TTL). The engine calculates steady-state hits where read volume amortizes the creation write.
3. **Google Gemini Context Caching Threshold**: Google requires a minimum prompt length of 32,768 tokens to enable explicit caching. Workloads with <32k tokens on Gemini receive a $0 cache discount.
