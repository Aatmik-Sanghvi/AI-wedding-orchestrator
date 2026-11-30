import { Capabilities } from "@/components/landing/capabilities";
import { FinalCta } from "@/components/landing/final-cta";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MenuWhatsappShowcase } from "@/components/landing/menu-whatsapp-showcase";
import { MetricsStrip } from "@/components/landing/metrics-strip";
import { Navbar } from "@/components/landing/navbar";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Hero />
        <MetricsStrip />
        <Capabilities />
        <MenuWhatsappShowcase />
        <HowItWorks />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
