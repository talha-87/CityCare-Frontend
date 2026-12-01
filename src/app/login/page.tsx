"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { homeForRole, login } from "@/lib/auth";
const schema=z.object({email:z.email("Enter a valid email"),password:z.string().min(1,"Password is required")});
type Values=z.infer<typeof schema>;
const demos=[{role:"ADMIN",label:"Admin",email:process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL,password:process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD,emoji:"🛡️"},{role:"CITIZEN",label:"Citizen",email:process.env.NEXT_PUBLIC_DEMO_CITIZEN_EMAIL,password:process.env.NEXT_PUBLIC_DEMO_CITIZEN_PASSWORD,emoji:"👤"},{role:"STAFF",label:"Staff",email:process.env.NEXT_PUBLIC_DEMO_STAFF_EMAIL,password:process.env.NEXT_PUBLIC_DEMO_STAFF_PASSWORD,emoji:"🧰"}] as const;
export default function Login(){const router=useRouter();const [busy,setBusy]=useState(false);const {register,handleSubmit,setValue,formState:{errors}}=useForm<Values>({resolver:zodResolver(schema)});
 async function submit(v:Values){setBusy(true);try{const s=await login(v.email,v.password);toast.success("Welcome to CityCare");router.push(homeForRole(s.user.role));}catch(e){toast.error(e instanceof Error?e.message:"Unable to sign in");}finally{setBusy(false);}}
 async function demo(d:typeof demos[number]){if(!d.email||!d.password||d.password==="CHANGE_TO_DEMO_PASSWORD"){toast.error("Set the demo account credentials in .env.local first.");return;}setValue("email",d.email);setValue("password",d.password);await submit({email:d.email,password:d.password});}
 return <main className="auth-page"><section className="auth-card"><span className="eyebrow">WELCOME BACK</span><h1>Sign in to CityCare</h1><p>Access your city services, requests and updates from one secure place.</p><form className="form-stack" onSubmit={handleSubmit(submit)}><div className="field"><label>Email address</label><input type="email" placeholder="you@example.com" {...register("email")}/>{errors.email&&<small className="field-error">{errors.email.message}</small>}</div><div className="field"><label>Password</label><input type="password" placeholder="Enter your password" {...register("password")}/>{errors.password&&<small className="field-error">{errors.password.message}</small>}</div><button className="btn btn-primary" disabled={busy}>{busy?"Signing in…":<> <LockKeyhole size={16}/> Sign in <ArrowRight size={16}/></>}</button></form><div className="form-divider">OR QUICK DEMO LOGIN</div><div className="demo-grid">{demos.map(d=><button key={d.role} className="demo-btn" onClick={()=>demo(d)} disabled={busy}><span>{d.emoji}</span>{d.label}<small>Demo login</small></button>)}</div><p style={{textAlign:"center",fontSize:12,marginTop:22}}>New to CityCare? <Link href="/register" style={{color:"var(--teal)",fontWeight:800}}>Create an account</Link></p></section></main>}
