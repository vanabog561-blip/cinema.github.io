import { prisma } from '../config/db.js';
import { z } from 'zod';
import { HttpError } from '../middleware/errors.js';
export const films=()=>prisma.film.findMany({orderBy:{id:'asc'}});
export const halls=()=>prisma.hall.findMany({orderBy:{id:'asc'}});
export const sessions=()=>prisma.session.findMany({include:{film:true,hall:true},orderBy:{startsAt:'asc'}});
export async function seats(id) {
 const s=await prisma.session.findUnique({where:{id},include:{hall:true,bookings:{select:{seat:true}}}});
 if(!s) throw new HttpError(404,'Сеанс не найден');
 return {sessionId:id,capacity:s.hall.capacity,occupied:s.bookings.map(b=>b.seat).sort((a,b)=>a-b)};
}
export const addFilm=body=>prisma.film.create({data:z.object({title:z.string().trim().min(1).max(200),duration:z.number().int().min(1).max(600)}).strict().parse(body)});
