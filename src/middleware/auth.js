import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';
import { HttpError, wrap } from './errors.js';
export const requireAuth = wrap(async (req,res,next) => {
  const match = /^Bearer (\S+)$/.exec(req.get('Authorization') || '');
  if (!match) throw new HttpError(401,'Требуется JWT');
  let payload;
  try { payload = jwt.verify(match[1],process.env.JWT_SECRET,{algorithms:['HS256']}); }
  catch { throw new HttpError(401,'Недействительный JWT'); }
  const id = Number(payload.sub);
  if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(401,'Недействительный JWT');
  const user = await prisma.user.findUnique({where:{id},select:{id:true,role:true}});
  if (!user) throw new HttpError(401,'Пользователь не найден');
  req.user = user; next();
});
export const requireRole = role => (req,res,next) => req.user?.role===role ? next() : next(new HttpError(403,'Недостаточно прав'));
