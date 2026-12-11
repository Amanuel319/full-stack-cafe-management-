import fs from 'node:fs';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';
const schema=fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8');
const menu=JSON.parse(fs.readFileSync(new URL('./seed-menu.json',import.meta.url),'utf8'));
try {
  await pool.query(schema);
  for (const item of menu) {
    await pool.query(`INSERT INTO menu(id,name,description,price,image,category,is_available)
      VALUES($1,$2,$3,$4,$5,$6,TRUE)
      ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description,price=EXCLUDED.price,image=EXCLUDED.image,category=EXCLUDED.category`,
      [item.id,item.name,item.description,item.price,item.image,item.category]);
  }
  await pool.query("SELECT setval(pg_get_serial_sequence('menu','id'),GREATEST((SELECT COALESCE(MAX(id),1) FROM menu),1))");
  const username=process.env.ADMIN_USERNAME||'admin';
  const password=process.env.ADMIN_PASSWORD;
  if (!password || password.length<12) throw new Error('Set ADMIN_PASSWORD in server/.env to at least 12 characters before setup.');
  const hash=await bcrypt.hash(password,12);
  await pool.query(`INSERT INTO admins(username,password) VALUES($1,$2)
    ON CONFLICT(username) DO UPDATE SET password=EXCLUDED.password`,[username,hash]);
  console.log(`Database ready. Seeded ${menu.length} original menu items. Admin: ${username}`);
} catch(e) { console.error(e); process.exitCode=1; }
finally { await pool.end(); }
