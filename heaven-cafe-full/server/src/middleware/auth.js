import jwt from "jsonwebtoken";
export function requireAuth(req,res,next){
 const token=req.cookies?.heaven_token;
 if(!token)return res.status(401).json({message:"Please log in first."});
 try{req.user=jwt.verify(token,process.env.JWT_SECRET);next();}
 catch{res.clearCookie("heaven_token");res.status(401).json({message:"Your session expired. Please log in again."});}
}
export function requireAdmin(req,res,next){if(req.user?.role!=="admin")return res.status(403).json({message:"Administrator access required."});next();}
export function requireCustomer(req,res,next){if(req.user?.role!=="customer")return res.status(403).json({message:"Customer account required."});next();}
