"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession, homeForRole, type Session } from "@/lib/auth";
import type { Role } from "@/lib/types";
export function Guard({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const router=useRouter(); const [ready,setReady]=useState(false); const [session,setSession]=useState<Session|null>(null);
  useEffect(()=>{const s=getSession();setSession(s);if(!s)router.replace("/login");else if(!roles.includes(s.user.role))router.replace(homeForRole(s.user.role));else setReady(true);},[router,roles]);
  if(!ready||!session) return <div className="page-loading"><span className="loader"/>Checking secure session…</div>;
  return <>{children}</>;
}
