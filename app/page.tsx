import { Capabilities } from "@/components/landing/capabilities";
import { FinalCta } from "@/components/landing/final-cta";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MetricsStrip } from "@/components/landing/metrics-strip";
import { Navbar } from "@/components/landing/navbar";
import { WhatsappShowcase } from "@/components/landing/whatsapp-showcase";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Hero />
        <MetricsStrip />
        <Capabilities />
        <WhatsappShowcase />
        <HowItWorks />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
