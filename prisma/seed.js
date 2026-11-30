import 'dotenv/config';
import argon2 from 'argon2';
import { prisma } from '../src/config/db.js';
try {
 const email=process.env.ADMIN_EMAIL?.trim().toLowerCase();
 const password=process.env.ADMIN_PASSWORD;
 if(!email || !password || password.length<10 || password.startsWith('REPLACE_')) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
 const passwordHash=await argon2.hash(password,{type:argon2.argon2id});
 await prisma.user.upsert({where:{email},create:{email,name:'Administrator',role:'admin',passwordHash},update:{role:'admin',passwordHash}});
 const hall=await prisma.hall.upsert({where:{name:'Зал 1'},update:{},create:{name:'Зал 1',capacity:50}});
 let film=await prisma.film.findFirst({where:{title:'Учебный фильм'}});
 if(!film) film=await prisma.film.create({data:{title:'Учебный фильм',duration:110}});
 const session=await prisma.session.create({data:{filmId:film.id,hallId:hall.id,startsAt:new Date(Date.now()+86400000),price:1800}});
 console.log('Created session:',session.id);
} finally {await prisma.$disconnect();}
