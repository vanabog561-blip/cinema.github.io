import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { HttpError } from '../middleware/errors.js';
const email = z.string().trim().email().max(254).transform(s=>s.toLowerCase());
const password = z.string().min(10).max(128);
const publicUser = {id:true,name:true,email:true,role:true};
export async function register(body) {
  const {email:e,name,password:p} = z.object({email,name:z.string().trim().min(1).max(100),password}).strict().parse(body);
  return prisma.user.create({data:{email:e,name,role:'user',passwordHash:await argon2.hash(p,{type:argon2.argon2id})},select:publicUser});
}
export async function login(body) {
  const {email:e,password:p} = z.object({email,password}).strict().parse(body);
  const user=await prisma.user.findUnique({where:{email:e}});
  if (!user || !(await argon2.verify(user.passwordHash,p))) throw new HttpError(401,'Неверные учётные данные');
  return {accessToken:jwt.sign({},process.env.JWT_SECRET,{subject:String(user.id),expiresIn:'1h',algorithm:'HS256'})};
}
