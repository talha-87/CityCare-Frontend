"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {useState} from "react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {toast} from "sonner";
import {register as registerUser,login,homeForRole} from "@/lib/auth";
const schema=z.object({name:z.string().min(2,"Name must have at least 2 characters"),email:z.email("Enter a valid email"),phone:z.string().optional(),password:z.string().min(6,"Password must have at least 6 characters")});
type Values=z.infer<typeof schema>;
export default function Register(){const router=useRouter();const [busy,setBusy]=useState(false);const {register,handleSubmit,formState:{errors}}=useForm<Values>({resolver:zodResolver(schema)});
async function submit(v:Values){setBusy(true);try{await registerUser(v);const s=await login(v.email,v.password);toast.success("Account created");router.push(homeForRole(s.user.role));}catch(e){toast.error(e instanceof Error?e.message:"Registration failed");}finally{setBusy(false);}}
return <main className="auth-page"><section className="auth-card"><span className="eyebrow">JOIN CITYCARE</span><h1>Create your account</h1><p>Register as a citizen to report issues and apply for municipal services.</p><form className="form-stack" onSubmit={handleSubmit(submit)}><div className="field"><label>Full name</label><input placeholder="Your full name" {...register("name")}/>{errors.name&&<small className="field-error">{errors.name.message}</small>}</div><div className="field"><label>Email</label><input type="email" placeholder="you@example.com" {...register("email")}/>{errors.email&&<small className="field-error">{errors.email.message}</small>}</div><div className="field"><label>Phone (optional)</label><input placeholder="01XXXXXXXXX" {...register("phone")}/></div><div className="field"><label>Password</label><input type="password" placeholder="At least 6 characters" {...register("password")}/>{errors.password&&<small className="field-error">{errors.password.message}</small>}</div><button className="btn btn-primary" disabled={busy}>{busy?"Creating account…":"Create citizen account"}</button></form><p style={{textAlign:"center",fontSize:12,marginTop:20}}>Already registered? <Link href="/login" style={{color:"var(--teal)",fontWeight:800}}>Sign in</Link></p></section></main>}
