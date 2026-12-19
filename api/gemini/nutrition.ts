import { handleNutritionAnalysis, parseJsonBody } from '../../server/geminiService.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const parsed = parseJsonBody(req.body);
    if ('result' in parsed) {
      return res.status(parsed.result.status).json(parsed.result.body);
    }

    const result = await handleNutritionAnalysis(parsed.data);
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('Vercel nutrition route error:', err);
    return res.status(500).json({ error: 'Unexpected server error during nutrition analysis.' });
  }
}
