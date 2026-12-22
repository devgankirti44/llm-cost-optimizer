# ARCHITECTURE

## System Overview & Deterministic Data Flow
The optimizer executes pure TypeScript evaluation against first-party verified model pricing and Artificial Analysis Intelligence Index score tolerances.

\`\`\`mermaid
graph TD
    A[Workload Specification] --> B[Segment Disjoint Traffic]
    B --> C[Lever 1: Right-Sizing against Quality Floor]
    C --> D[Lever 2: Fast-Tier Routing on Remaining Traffic]
    D --> E[Lever 3: Batch API 50% on Deferrable Portion]
    E --> F[Lever 4: Prompt Cache on Synchronous Remainder]
    F --> G[Lever 5: Committed Volume 20% Discount]
    G --> H[Waterfall Aggregation & Risk Band Scoring]
\`\`\`

## Strict Lever Ordering (Non-Commutative)
1. **Right-Sizing**: Downgrade model only if candidate clears \`floor = max(20, currentScore - tolerance)\`.
2. **Routing**: Split 25% of traffic to a light tier when right-sizing fails floor criteria.
3. **Batching**: Applies 50% discount strictly to the deferrable slice.
4. **Caching**: Applies discount strictly to the synchronous remainder for prefixes \ge min tokens.
5. **Committed Volume**: Applies 20% discount only to the net base committed spend (> $1,000/mo).

## Performance Bounds
- **Engine Execution**: < 0.2ms client-side per line (Pure O(N) evaluation over N=14 models).
- **Edge Extraction**: P95 < 200ms with graceful regex fallback when AI is budget-capped.