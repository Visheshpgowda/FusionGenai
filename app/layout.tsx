import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs'
import { ToasterProvider } from "@/components/toaster-provider";
import { CrispProvider } from "@/components/crisp-provider";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toaster";
import { Suspense } from "react";

import { twMerge } from "tailwind-merge";
const IBM_PLEX = IBM_Plex_Sans({ subsets: ["latin"] ,
                              weight:['400','500','600','700'],
                              variable:'--font-ibm-plex'
});

export const metadata: Metadata = {
  title: "Genius",
  description: "A Ai PlatForm",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
    <CrispProvider/>
    <html lang="en">
      <body className={cn("font-IBMPlex antialiased",IBM_PLEX.variable)}>
        
        <Suspense>
        {children}
        </Suspense></body>
    </html>
  
    </ClerkProvider>
    
  );
}
``