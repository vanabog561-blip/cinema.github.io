import { z } from 'zod';
import { prisma } from '../config/db.js';
import { HttpError } from '../middleware/errors.js';
const int = z.number().int().positive().max(2147483647);
const dataSchema=z.object({sessionId:int,seat:int}).strict();
const include={session:{include:{film:true,hall:true}}};
const scope = user => user.role==='admin'?{}:{userId:user.id};
export const parseId = s => int.parse(Number(s));
async function get(id,user,db=prisma) {
  const row=await db.booking.findUnique({where:{id},include});
  if(!row) throw new HttpError(404,'Бронь не найдена');
  if(user.role!=='admin' && row.userId!==user.id) throw new HttpError(403,'Чужая бронь');
  return row;
}
async function check(db,sessionId,seat) {
  const s=await db.session.findUnique({where:{id:sessionId},include:{hall:true}});
  if(!s) throw new HttpError(404,'Сеанс не найден');
  if(s.startsAt<=new Date() || seat>s.hall.capacity) throw new HttpError(400,'Сеанс начался или место вне зала');
}
export const list=user=>prisma.booking.findMany({where:scope(user),include,orderBy:{id:'desc'}});
export const one=get;
export const create=(body,user)=>prisma.$transaction(async db=>{
  const data=dataSchema.parse(body); await check(db,data.sessionId,data.seat);
  return db.booking.create({data:{...data,userId:user.id},include});
});
export const update=(id,body,user)=>prisma.$transaction(async db=>{
  const data=z.object({seat:int}).strict().parse(body);
  const old=await get(id,user,db); await check(db,old.sessionId,data.seat);
  return db.booking.update({where:{id,...scope(user)},data,include});
});
export const remove=(id,user)=>prisma.$transaction(async db=>{
  const old=await get(id,user,db);
  if(user.role!=='admin' && old.session.startsAt<=new Date()) throw new HttpError(400,'Сеанс уже начался');
  await db.booking.delete({where:{id,...scope(user)}}); return {deleted:true};
});
