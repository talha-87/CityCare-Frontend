import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
export const metadata: Metadata = {
 title: { default: "CityCare — City services, made simpler", template: "%s | CityCare" },
 description: "A transparent digital platform for city services, complaints and municipal applications.",
 openGraph: { title: "CityCare", description: "City services, made simpler.", type: "website" }
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body><Providers><SiteHeader/>{children}</Providers></body></html>;
}
