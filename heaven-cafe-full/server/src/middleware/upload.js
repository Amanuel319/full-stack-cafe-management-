import multer from "multer";
import fs from "node:fs";
import path from "node:path";
const dir=path.resolve("uploads");
fs.mkdirSync(dir,{recursive:true});
const storage=multer.diskStorage({destination:(_req,_file,cb)=>cb(null,dir),filename:(_req,file,cb)=>cb(null,`${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)});
export const upload=multer({storage,limits:{fileSize:5*1024*1024},fileFilter:(_req,file,cb)=>{const ok=["image/jpeg","image/png","image/webp"].includes(file.mimetype);cb(ok?null:new Error("Only JPG, PNG or WEBP images are accepted."),ok);}});
