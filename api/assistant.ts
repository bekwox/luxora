import { GoogleGenAI } from '@google/genai';

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: unknown): void;
  end(): void;
}

interface RawCatalogItem {
  id?: unknown;
  name?: unknown;
  brand?: unknown;
  category?: unknown;
  categorySlug?: unknown;
  priceUsd?: unknown;
  price?: unknown;
  oldPriceUsd?: unknown;
  oldPrice?: unknown;
  stock?: unknown;
  rating?: unknown;
  shortNote?: unknown;
  description?: unknown;
  specs?: unknown;
}

function parseBody(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
}

function asText(value: unknown, maxLen: number): string {
  if (typeof value === 'string') return value.slice(0, maxLen);
  if (Array.isArray(value)) {
    return value
      .map((entry) => {
        if (entry && typeof entry === 'object' && 'label' in entry && 'value' in entry) {
          return `${String((entry as { label: unknown }).label)}: ${String((entry as { value: unknown }).value)}`;
        }
        return String(entry ?? '');
      })
      .join(', ')
      .slice(0, maxLen);
  }
  return '';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error:
        'AI shopping assistant is not configured on the server. Add GEMINI_API_KEY in Vercel Project Settings > Environment Variables to enable live recommendations.',
    });
    return;
  }

  try {
    const body = parseBody(req.body);
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const language = body.language === 'uz' || body.language === 'ru' ? body.language : 'en';
    const currency = body.currency === 'USD' ? 'USD' : 'UZS';
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const rawCatalog = Array.isArray(body.catalog) ? (body.catalog as RawCatalogItem[]).slice(0, 60) : [];

    if (!message || message.length > 600) {
      res.status(400).json({ error: 'Please provide a concise shopping question (1-600 characters).' });
      return;
    }

    const catalog = rawCatalog
      .map((item) => {
        const id = typeof item.id === 'string' ? item.id.trim() : '';
        if (!id) return null;
        const priceVal = Number(item.priceUsd ?? item.price ?? 0);
        const oldPriceVal = item.oldPriceUsd ?? item.oldPrice;
        return {
          id,
          name: asText(item.name, 100),
          brand: asText(item.brand, 60),
          category: asText(item.category ?? item.categorySlug, 60),
          priceUsd: Number.isFinite(priceVal) ? priceVal : 0,
          oldPriceUsd: oldPriceVal !== undefined && Number.isFinite(Number(oldPriceVal)) ? Number(oldPriceVal) : undefined,
          stock: Number.isFinite(Number(item.stock)) ? Math.max(0, Math.floor(Number(item.stock))) : 0,
          rating: Number.isFinite(Number(item.rating)) ? Number(item.rating) : 5,
          description: asText(item.description ?? item.shortNote, 140),
          specs: asText(item.specs, 140),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

    const client = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const languageInstruction =
      language === 'uz'
        ? 'Respond fluently in Uzbek (Latin script).'
        : language === 'ru'
        ? 'Respond fluently in Russian.'
        : 'Respond fluently in English.';

    const catalogDigest = catalog
      .map(
        (item) =>
          `- ID: ${item.id} | Name: ${item.name} | Brand: ${item.brand} | Category: ${item.category} | PriceUSD: $${item.priceUsd}${
            item.oldPriceUsd ? ` (was $${item.oldPriceUsd})` : ''
          } | Stock: ${item.stock} | Rating: ${item.rating}/5 | Info: ${item.description}${
            item.specs ? ` | Specs: ${item.specs}` : ''
          }`
      )
      .join('\n');

    const conversationContext = history
      .map((h) => {
        const row = h && typeof h === 'object' ? (h as { role?: unknown; text?: unknown }) : {};
        const speaker = row.role === 'assistant' || row.role === 'model' ? 'Concierge' : 'Customer';
        return `${speaker}: ${String(row.text || '').slice(0, 280)}`;
      })
      .join('\n');

    const systemInstruction = `You are the LUXORA Infinity Shopping Concierge — refined, concise, accurate, and genuinely helpful.
${languageInstruction}
Display currency preference: ${currency} (note: base catalog values are stored in USD; if referencing UZS, multiply by 12800 and clearly write "so'm").

STRICT GROUNDING RULES:
1. Recommend ONLY products that exist in the LIVE CATALOG below. NEVER invent products, specs, prices, discounts, or stock counts.
2. When comparing products, cite exact facts from the catalog.
3. Return between 0 and 4 exact product IDs inside "recommendedProductIds" matching the IDs listed below.
4. Keep "reply" concise (2-4 polished sentences, no markdown tables, no buzzwords).
5. If nothing in the catalog fits the request, say so plainly and suggest the closest real categories.

LIVE CATALOG:
${catalogDigest}`;

    const promptInput = conversationContext
      ? `Recent conversation:\n${conversationContext}\n\nLatest customer request: ${message}`
      : message;

    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string', description: 'Concise, grounded response to the shopper.' },
            recommendedProductIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Exact IDs from the provided live catalog that best answer the request.',
            },
          },
          required: ['reply', 'recommendedProductIds'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    let parsed: { reply?: string; recommendedProductIds?: string[] } = {};
    try {
      parsed = JSON.parse(raw) as { reply?: string; recommendedProductIds?: string[] };
    } catch {
      parsed = { reply: raw, recommendedProductIds: [] };
    }

    const validIds = new Set(catalog.map((c) => c.id));
    const safeIds = Array.isArray(parsed.recommendedProductIds)
      ? parsed.recommendedProductIds.filter((id) => typeof id === 'string' && validIds.has(id)).slice(0, 4)
      : [];

    res.status(200).json({
      reply:
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : 'Here are the closest matches from our current catalog.',
      recommendedProductIds: safeIds,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unable to reach AI concierge right now.';
    console.error('LUXORA Assistant Error:', msg);
    res.status(502).json({
      error: 'The AI concierge could not complete this request right now. Please try again shortly or browse the catalog filters.',
    });
  }
}
