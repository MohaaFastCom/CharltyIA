import { Analysis } from "@/components/landing/analysis";
import { Faq } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { Performance } from "@/components/landing/performance";
import { Pricing } from "@/components/landing/pricing";
import { Reviews } from "@/components/landing/reviews";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Analysis />
        <Performance />
        <Pricing />
        <Reviews />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
