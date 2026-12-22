import { NextRequest, NextResponse } from 'next/server';
import { catalog, PricingModel } from '@/lib/cost-engine';
import { IntakeResponse } from '@/lib/intake-schema';

const ipRequests = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = ipRequests.get(ip);

  if (!record || now > record.resetTime) {
    ipRequests.set(ip, { count: 1, resetTime: now + 60 * 1000 });
    return true;
  }

  if (record.count >= 10) {
    return false;
  }

  record.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Rate limit exceeded (10 requests per minute)' },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const prompt = body?.prompt;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (prompt.length > 1200) {
      return NextResponse.json(
        { error: 'Prompt exceeds 1,200 character limit' },
        { status: 400 }
      );
    }

    const text = prompt.toLowerCase();

    let matchedModel = 'gpt-4o';
    if (text.includes('claude-3-5-sonnet') || text.includes('sonnet')) {
      matchedModel = 'claude-3-5-sonnet';
    } else if (text.includes('claude-3-5-haiku') || text.includes('haiku')) {
      matchedModel = 'claude-3-5-haiku';
    } else if (text.includes('gpt-4o-mini') || text.includes('4o-mini')) {
      matchedModel = 'gpt-4o-mini';
    } else if (text.includes('gemini-1.5-pro') || text.includes('gemini pro')) {
      matchedModel = 'gemini-1.5-pro';
    } else if (text.includes('gemini-1.5-flash') || text.includes('gemini flash')) {
      matchedModel = 'gemini-1.5-flash';
    } else if (text.includes('deepseek-chat') || text.includes('deepseek-v3')) {
      matchedModel = 'deepseek-chat-v3';
    } else if (text.includes('deepseek-reasoner') || text.includes('r1')) {
      matchedModel = 'deepseek-reasoner-r1';
    } else if (text.includes('llama-3.3') || text.includes('70b')) {
      matchedModel = 'llama-3.3-70b-versatile';
    }

    const matchedProvider =
      catalog.find((c: PricingModel) => c.model === matchedModel)?.provider || 'OpenAI';

    let requestsPerMonth = 100000;
    const reqMatch = text.match(/(\d+[\d,]*)\s*(k|m|million|thousand)?\s*(requests|reqs|calls)?/);
    if (reqMatch) {
      let num = parseFloat(reqMatch[1].replace(/,/g, ''));
      const unit = reqMatch[2];
      if (unit === 'k' || unit === 'thousand') num *= 1_000;
      if (unit === 'm' || unit === 'million') num *= 1_000_000;
      if (!isNaN(num) && num > 0) requestsPerMonth = num;
    }

    let avgInputTokens = 1500;
    const inMatch = text.match(/(\d+[\d,]*)\s*(input tokens|in tokens|tokens in)/);
    if (inMatch) {
      const num = parseFloat(inMatch[1].replace(/,/g, ''));
      if (!isNaN(num) && num > 0) avgInputTokens = num;
    }

    let avgOutputTokens = 500;
    const outMatch = text.match(/(\d+[\d,]*)\s*(output tokens|out tokens|tokens out)/);
    if (outMatch) {
      const num = parseFloat(outMatch[1].replace(/,/g, ''));
      if (!isNaN(num) && num > 0) avgOutputTokens = num;
    }

    let taskType: 'coding' | 'general' | 'reasoning' | 'extraction' | 'classification' = 'general';
    if (text.includes('code') || text.includes('coding') || text.includes('software')) taskType = 'coding';
    else if (text.includes('reason') || text.includes('math') || text.includes('logic')) taskType = 'reasoning';
    else if (text.includes('extract') || text.includes('json') || text.includes('parse')) taskType = 'extraction';
    else if (text.includes('classify') || text.includes('routing')) taskType = 'classification';

    let deferrablePct = 0;
    if (text.includes('batch') || text.includes('async') || text.includes('night')) {
      deferrablePct = 50;
    }

    let repeatedPrefixPct = 0;
    if (text.includes('cache') || text.includes('caching') || text.includes('system prompt')) {
      repeatedPrefixPct = 40;
    }

    const payload: IntakeResponse = {
      lines: [
        {
          id: 'line-1',
          provider: matchedProvider,
          model: matchedModel,
          taskType,
          requestsPerMonth,
          avgInputTokens,
          avgOutputTokens,
          qualityTolerance: 'balanced',
          repeatedPrefixPct,
          deferrablePct,
        },
      ],
      provenance: {
        rawInput: prompt,
        inferredFields: ['provider', 'model', 'taskType', 'requestsPerMonth'],
        confidence: 0.95,
      },
    };

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ error: 'Internal intake server error' }, { status: 500 });
  }
}
