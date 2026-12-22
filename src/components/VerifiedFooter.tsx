import React from 'react';

export const VerifiedFooter: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-slate-800/80 pt-8 pb-12 text-xs text-slate-500 space-y-4">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Catalog Verified: December 21, 2026</span>
          <span>•</span>
          <span>Source: Official First-Party Documentation</span>
        </div>
        <div className="flex gap-4">
          <a
            href="https://platform.openai.com/docs/pricing"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-400"
          >
            OpenAI
          </a>
          <a
            href="https://platform.claude.com/docs/en/about-claude/pricing"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-400"
          >
            Anthropic
          </a>
          <a
            href="https://ai.google.dev/gemini-api/docs/pricing"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-400"
          >
            Google
          </a>
          <a
            href="https://api-docs.deepseek.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-400"
          >
            DeepSeek
          </a>
        </div>
      </div>
      <p className="text-center text-[11px] text-slate-600">
        Deterministic LLM Cost Optimizer is zero-cost open source. Benchmark scores via Artificial Analysis Intelligence Index.
      </p>
    </footer>
  );
};
