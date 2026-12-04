interface VercelRequestLike {
  method?: string;
}

interface VercelResponseLike {
  status(code: number): VercelResponseLike;
  json(payload: unknown): void;
}

export default function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const key = process.env.GEMINI_API_KEY?.trim();
  const liveAvailable = Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);

  res.status(200).json({
    liveAvailable,
    model: 'gemini-4-hydrogen',
  });
}
