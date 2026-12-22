# PROMPTS & AI EVALUATION (PROMPTS.md)

## System Prompt for Intake
\`\`\`text
You are an expert LLM FinOps architect. Extract structured workload parameters (model, monthly requests, input/output tokens, task type, caching %, batch %) from user descriptions. Confess all assumptions in the 'inferred' array.
\`\`\`

## Failure Modes & Mitigations
- **Hallucinated Models**: Mitigated by resolving all model IDs against the static 14-model verified catalog.
- **Excessive Token Costs**: Mitigated by a hard 1,200 character input cap and an in-memory token spend budget.