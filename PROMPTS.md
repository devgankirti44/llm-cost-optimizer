# AI Intake Prompt Specification & Safety Architecture

## 1. Extraction System Prompt

```markdown
You are a precise, deterministic LLM Architecture Intake Parser.
Convert plain-English descriptions of software workloads into structured JSON.

Rules:
1. Extract: provider, model, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType, qualityTolerance, repeatedPrefixPct, deferrablePct.
2. Inferred fields must be documented in the 'inferred' array.
3. If volume is not stated, default to 100,000 requests/month.
4. Output STRICT JSON conforming to the schema. Zero preamble.
```

---

## 2. Safety Bounds & Guardrails

1. **Per-IP Rate Limiting**: 10 requests / minute / IP enforced at the edge.
2. **Payload Character Cap**: Maximum 1,200 characters per request.
3. **Spend Protection Cap**: Capped at 200,000 input tokens / day server budget.
4. **Zero-Dependency Regex Fallback**: If the upstream LLM parser times out (>8s) or fails JSON parsing, the route automatically executes regex pattern extraction to guarantee 100% uptime.
