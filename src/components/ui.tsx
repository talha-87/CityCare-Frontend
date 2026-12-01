import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";
export function PageTitle({eyebrow,title,description,action}:{eyebrow?:string;title:string;description?:string;action?:React.ReactNode}){return <div className="page-title"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description&&<p>{description}</p>}</div>{action&&<div>{action}</div>}</div>}
export function EmptyState({title="Nothing here yet",description="When there is something to show, it will appear here."}:{title?:string;description?:string}){return <div className="empty-state"><span><Inbox size={25}/></span><b>{title}</b><p>{description}</p></div>}
export function LoadingState(){return <div className="loading-state"><LoaderCircle className="spin" size={22}/> Loading live data…</div>}
export function ErrorState({message}:{message:string}){return <div className="error-state"><AlertCircle size={18}/>{message}</div>}
export function Status({value}:{value:string}){const v=value.toLowerCase().replaceAll("_"," ");return <span className={`status status-${v.replaceAll(" ","-")}`}>{v}</span>}
