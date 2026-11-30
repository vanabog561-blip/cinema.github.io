import { ZodError } from 'zod';
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const wrap = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
export function errors(err, req, res, next) {
  if (err instanceof ZodError) return res.status(400).json({error:'Некорректные данные'});
  if (err.code === 'P2002') return res.status(409).json({error:'Конфликт уникальности'});
  if (err.code === 'P2025') return res.status(404).json({error:'Ресурс не найден'});
  if (err.code === 'P2003') return res.status(409).json({error:'Конфликт связей'});
  const status = err instanceof HttpError ? err.status : err.type === 'entity.parse.failed' ? 400 : err.type === 'entity.too.large' ? 413 : 500;
  if(status===500) console.error(err.name, err.code || '');
  res.status(status).json({error:status===500?'Внутренняя ошибка сервера':status===413?'Слишком большой запрос':status===400?'Некорректные данные':err.message});
}
