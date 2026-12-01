import Link from "next/link";
export default function NotFound(){return <div className="not-found"><h1>404</h1><h2>Page not found</h2><p>The page you are looking for does not exist.</p><Link href="/" className="btn btn-primary">Return home</Link></div>}
