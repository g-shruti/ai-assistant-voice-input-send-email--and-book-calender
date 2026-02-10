import type { Request, Response, NextFunction } from 'express';
import { extractAndExecute } from '../services/intent.service.js';
import type { AppError } from '../middlewares/error.middleware.js';

export async function process(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const text = req.body?.text;
    console.log('text', text);
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({
        success: false,
        error: 'Missing or invalid "text" in request body.',
      });
      return;
    }
    const result = await extractAndExecute(text.trim());
    res.json(result);
  } catch (err) {
    next(err as AppError);
  }
}
