import type { Metadata } from "next";
import { Inter, Bricolage_Grotesque, Instrument_Serif, Sora } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["600", "700"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400" });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  title: "Roam Stays prototype",
  description: "Prototype with fixture data.",
  robots: { index: false, follow: false },
};

// Sets the identity variant before first paint, from the address only.
const variantScript = `try{var v=new URLSearchParams(location.search).get('v');document.documentElement.dataset.variant=(v==='1'||v==='2'||v==='3')?v:'4'}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-variant="4" suppressHydrationWarning
      className={`${inter.variable} ${bricolage.variable} ${instrument.variable} ${sora.variable} h-full antialiased`}>
      <head><script dangerouslySetInnerHTML={{ __html: variantScript }} /></head>
      <body className="min-h-full flex flex-col">
        <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
