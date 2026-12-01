"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, Menu, X, ArrowUpRight, LogOut } from "lucide-react";
import { clearSession, getSession, homeForRole, type Session } from "@/lib/auth";
export function SiteHeader() {
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { const sync=()=>setSession(getSession()); sync(); window.addEventListener("citycare-auth",sync); return()=>window.removeEventListener("citycare-auth",sync); }, []);
  const links = [["Services","/services"],["About","/about"],["Contact","/contact"],["FAQ","/faq"]];
  return <header className="site-header"><div className="container nav-wrap">
    <Link href="/" className="brand"><span className="brand-mark">C</span><span>citycare<span className="brand-dot">.</span><small>PUBLIC SERVICE PORTAL</small></span></Link>
    <nav className={open?"nav-links nav-open":"nav-links"}>{links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)}>{label}</Link>)}</nav>
    <div className="nav-actions">{session ? <><Link className="nav-dashboard" href={homeForRole(session.user.role)}>Dashboard <ArrowUpRight size={15}/></Link><button className="icon-btn" aria-label="Sign out" onClick={()=>{clearSession();location.href="/";}}><LogOut size={17}/></button></> : <><Link className="nav-login" href="/login">Sign in</Link><Link className="btn btn-primary btn-small" href="/register">Get started <ArrowUpRight size={15}/></Link></>}</div>
    <button className="mobile-menu" aria-label="Toggle menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>;
}
