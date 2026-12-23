'use client';

import dynamic from 'next/dynamic';

const CostOptimizerApp = dynamic(
  () => import('@/components/CostOptimizerApp'),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-500 text-sm">Loading Optimizer...</div>
      </div>
    ),
  }
);

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6">
      <CostOptimizerApp />
    </main>
  );
}