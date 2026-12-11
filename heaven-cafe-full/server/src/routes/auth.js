import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
const router=Router();
function loginCookie(res,user){const token=jwt.sign({id:user.id,role:user.role,name:user.name},process.env.JWT_SECRET,{expiresIn:"7d"});res.cookie("heaven_token",token,{httpOnly:true,secure:process.env.COOKIE_SECURE==="true",sameSite:"lax",maxAge:7*86400000,path:"/"});}
router.post("/register",async(req,res,next)=>{try{const {name,phone,password}=req.body;if(!name?.trim()||!phone?.trim()||typeof password!=="string"||password.length<8)return res.status(400).json({message:"Enter your name, phone and a password of at least 8 characters."});const hash=await bcrypt.hash(password,12);const q=await pool.query("INSERT INTO customers(name,phone,password) VALUES($1,$2,$3) RETURNING id,name,phone",[name.trim(),phone.trim(),hash]);const user={...q.rows[0],role:"customer"};loginCookie(res,user);res.status(201).json({user});}catch(e){if(e.code==="23505")return res.status(409).json({message:"This phone number is already registered."});next(e);}});
router.post("/login",async(req,res,next)=>{try{const {phone,password}=req.body;const q=await pool.query("SELECT id,name,phone,password FROM customers WHERE phone=$1",[phone||""]);const u=q.rows[0];if(!u||!await bcrypt.compare(password||"",u.password))return res.status(401).json({message:"Invalid phone number or password."});const user={id:u.id,name:u.name,phone:u.phone,role:"customer"};loginCookie(res,user);res.json({user});}catch(e){next(e);}});
router.post("/admin/login",async(req,res,next)=>{try{const {username,password}=req.body;const q=await pool.query("SELECT id,username,password FROM admins WHERE username=$1",[username||""]);const a=q.rows[0];if(!a||!await bcrypt.compare(password||"",a.password))return res.status(401).json({message:"Invalid administrator username or password."});const user={id:a.id,name:a.username,role:"admin"};loginCookie(res,user);res.json({user});}catch(e){next(e);}});
router.get("/me",requireAuth,(req,res)=>res.json({user:req.user}));
router.post("/logout",(_req,res)=>{res.clearCookie("heaven_token",{httpOnly:true,secure:process.env.COOKIE_SECURE==="true",sameSite:"lax",path:"/"});res.json({message:"Logged out."});});
export default router;
