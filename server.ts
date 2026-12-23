import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface CatalogItemInput {
  id: string;
  name: string;
  brand: string;
  category: string;
  priceUsd: number;
  oldPriceUsd?: number;
  stock: number;
  rating: number;
  description: string;
  specs: string;
}

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/assistant/status', (_req, res) => {
    const configured = Boolean(process.env.GEMINI_API_KEY);
    res.json({ available: configured, configured });
  });

  app.post('/api/assistant', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'AI shopping assistant is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets to enable live recommendations.',
        });
        return;
      }

      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      const language = req.body?.language === 'uz' || req.body?.language === 'ru' ? req.body.language : 'en';
      const currency = req.body?.currency === 'USD' ? 'USD' : 'UZS';
      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
      const rawCatalog = Array.isArray(req.body?.catalog)
        ? (req.body.catalog as Record<string, unknown>[]).slice(0, 60)
        : [];

      if (!message || message.length > 600) {
        res.status(400).json({ error: 'Please provide a concise shopping question (1-600 characters).' });
        return;
      }

      const catalog: CatalogItemInput[] = rawCatalog
        .flatMap((item): CatalogItemInput[] => {
          const id = typeof item?.id === 'string' ? item.id.trim() : '';
          if (!id) return [];
          const specsRaw = item.specs;
          const specsText = Array.isArray(specsRaw)
            ? specsRaw
                .map((s) =>
                  s && typeof s === 'object' && 'label' in s && 'value' in s
                    ? `${String((s as { label: unknown }).label)}: ${String((s as { value: unknown }).value)}`
                    : String(s ?? '')
                )
                .join(', ')
            : String(specsRaw ?? '');
          const priceVal = Number(item.priceUsd ?? item.price ?? 0);
          const oldPriceRaw = item.oldPriceUsd ?? item.oldPrice;
          const oldPriceVal = oldPriceRaw !== undefined ? Number(oldPriceRaw) : NaN;
          const entry: CatalogItemInput = {
            id,
            name: String(item.name ?? ''),
            brand: String(item.brand ?? ''),
            category: String(item.category ?? item.categorySlug ?? ''),
            priceUsd: Number.isFinite(priceVal) ? priceVal : 0,
            ...(Number.isFinite(oldPriceVal) ? { oldPriceUsd: oldPriceVal } : {}),
            stock: Number.isFinite(Number(item.stock)) ? Math.max(0, Math.floor(Number(item.stock))) : 0,
            rating: Number.isFinite(Number(item.rating)) ? Number(item.rating) : 5,
            description: String(item.description ?? item.shortNote ?? ''),
            specs: specsText,
          };
          return [entry];
        });

      const client =
        aiClient ||
        new GoogleGenAI({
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
            } | Stock: ${item.stock} | Rating: ${item.rating}/5 | Info: ${item.description.slice(0, 140)}${
              item.specs ? ` | Specs: ${item.specs.slice(0, 140)}` : ''
            }`
        )
        .join('\n');

      const conversationContext = history
        .map((h: { role?: string; text?: string }) =>
          `${h.role === 'assistant' || h.role === 'model' ? 'Concierge' : 'Customer'}: ${String(h.text || '').slice(0, 280)}`
        )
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
      const parsed = JSON.parse(raw) as { reply?: string; recommendedProductIds?: string[] };
      const validIds = new Set(catalog.map((c) => c.id));
      const safeIds = Array.isArray(parsed.recommendedProductIds)
        ? parsed.recommendedProductIds.filter((id) => typeof id === 'string' && validIds.has(id)).slice(0, 4)
        : [];

      res.json({
        reply: typeof parsed.reply === 'string' && parsed.reply.trim()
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
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUXORA server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LUXORA server:', err);
  process.exit(1);
});
