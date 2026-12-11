import { Analysis } from "@/components/landing/analysis";
import { Faq } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { Platforms } from "@/components/landing/platforms";
import { Performance } from "@/components/landing/performance";
import { Pricing } from "@/components/landing/pricing";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Platforms />
        <Analysis />
        <Performance />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
