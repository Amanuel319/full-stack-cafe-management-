const API=import.meta.env.VITE_API_URL||"http://localhost:5000/api";
export const SERVER=import.meta.env.VITE_SERVER_URL||"http://localhost:5000";
async function request(path,options={}){
 const isForm=options.body instanceof FormData;
 const res=await fetch(`${API}${path}`,{credentials:"include",...options,headers:{...(isForm?{}:{"Content-Type":"application/json"}),...(options.headers||{})}});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.message||"Request failed");
 return data;
}
export const api={
 get:(p)=>request(p),
 post:(p,b)=>request(p,{method:"POST",body:b instanceof FormData?b:JSON.stringify(b)}),
 patch:(p,b)=>request(p,{method:"PATCH",body:JSON.stringify(b)}),
 put:(p,b)=>request(p,{method:"PUT",body:b instanceof FormData?b:JSON.stringify(b)}),
 delete:(p)=>request(p,{method:"DELETE"})
};
export const imageUrl=(p)=>p?(p.startsWith("http")?p:`${SERVER}${p}`):"";
