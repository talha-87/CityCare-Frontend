"use client";
import {useEffect} from "react";
export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>{console.error(error)},[error]);return <div className="not-found"><h1>Something went wrong</h1><p>We could not load this page right now.</p><button className="btn btn-primary" onClick={()=>reset()}>Try again</button></div>}
