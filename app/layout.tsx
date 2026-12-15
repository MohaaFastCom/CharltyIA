import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "./globals.css";
import { AfkPrompt } from "@/components/afk/afk-prompt";

export const metadata: Metadata = {
  title: "Chartly — Vos graphiques de trading décryptés par l'IA",
  description:
    "Importez une capture TradingView ou MetaTrader et lisez la structure de marché, la liquidité, le ratio R/R et les probabilités de setup.",
};

export const viewport: Viewport = { themeColor: "#080706" };

const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || "zr2wr6u8nt";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Chartly",
  alternateName: ["GetChartly", "Chartly IA"],
  url: "https://getchartly.vercel.app/",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <AfkPrompt />
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(CLARITY_ID)});`}
        </Script>
      </body>
    </html>
  );
}
