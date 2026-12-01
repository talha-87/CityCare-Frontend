"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Bell, BriefcaseBusiness, Building2, ChartNoAxesCombined, ClipboardList, CreditCard, FileText, FolderKanban, LayoutDashboard, LogOut, Settings, ShieldCheck, Tags, Users, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { clearSession, getSession, roleLabel } from "@/lib/auth";
import type { Role } from "@/lib/types";
const menus: Record<Role, {label:string;href:string;icon:typeof LayoutDashboard}[]> = {
 ADMIN:[{label:"Overview",href:"/admin/dashboard",icon:LayoutDashboard},{label:"Complaints",href:"/admin/complaints",icon:ClipboardList},{label:"Users",href:"/admin/users",icon:Users},{label:"Departments",href:"/admin/departments",icon:Building2},{label:"Categories",href:"/admin/categories",icon:Tags},{label:"Payments",href:"/admin/payments",icon:CreditCard},{label:"Audit logs",href:"/admin/audit-logs",icon:ShieldCheck}],
 CITIZEN:[{label:"Overview",href:"/citizen/dashboard",icon:LayoutDashboard},{label:"My complaints",href:"/citizen/complaints",icon:ClipboardList},{label:"New complaint",href:"/citizen/complaints/new",icon:FileText},{label:"Applications",href:"/citizen/applications",icon:FolderKanban},{label:"Payments",href:"/citizen/payments",icon:CreditCard},{label:"My profile",href:"/citizen/profile",icon:Settings}],
 STAFF:[{label:"Overview",href:"/staff/dashboard",icon:LayoutDashboard},{label:"My assignments",href:"/staff/assignments",icon:BriefcaseBusiness},{label:"Applications",href:"/staff/applications",icon:FolderKanban},{label:"My profile",href:"/staff/profile",icon:Settings}]
};
export function PortalShell({role,children}:{role:Role;children:React.ReactNode}) {
 const path=usePathname();const router=useRouter();const [user,setUser]=useState<{name:string;email:string}|null>(null);const [mobile,setMobile]=useState(false);
 useEffect(()=>{const s=getSession();if(s)setUser(s.user);},[]);
 const items=menus[role];
 return <div className="portal"><aside className={mobile?"sidebar sidebar-open":"sidebar"}>
  <Link href="/" className="brand sidebar-brand"><span className="brand-mark">C</span><span>citycare<span className="brand-dot">.</span><small>CONTROL CENTER</small></span></Link>
  <div className="side-label">WORKSPACE</div><nav className="side-nav">{items.map(item=>{const Icon=item.icon;return <Link key={item.href} href={item.href} onClick={()=>setMobile(false)} className={path===item.href?"side-link active":"side-link"}><Icon size={18}/>{item.label}</Link>;})}</nav>
  <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span><b>Secure portal</b><small>Protected workspace</small></span></div><button className="side-link signout" onClick={()=>{clearSession();router.push("/login");}}><LogOut size={18}/>Sign out</button></div>
 </aside><main className="portal-main"><header className="portal-top"><button className="mobile-menu portal-menu" onClick={()=>setMobile(!mobile)} aria-label="Toggle navigation"><Menu/></button><div><span className="eyebrow">{roleLabel(role)} workspace</span><h2>Good day, {user?.name?.split(" ")[0]||"there"}</h2></div><div className="top-right"><span className="online-dot"/> <span>Connected</span><div className="avatar">{user?.name?.[0]?.toUpperCase()||"U"}</div></div></header><div className="portal-content">{children}</div></main></div>
}
