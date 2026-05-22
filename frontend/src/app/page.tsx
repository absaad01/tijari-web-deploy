import { Navbar } from "@/features/marketing/components/Navbar";
import { Hero } from "@/features/marketing/components/Hero";
import { ProblemSection } from "@/features/marketing/components/ProblemSection";
import { SolutionSection } from "@/features/marketing/components/SolutionSection";
import { ProductPreview } from "@/features/marketing/components/ProductPreview";
import { FeaturesSection } from "@/features/marketing/components/FeaturesSection";
import { PricingSection } from "@/features/marketing/components/PricingSection";
import { FAQSection } from "@/features/marketing/components/FAQSection";
import { FinalCTA } from "@/features/marketing/components/FinalCTA";
import { Footer } from "@/features/marketing/components/Footer";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <ProblemSection />
      <SolutionSection />
      <ProductPreview />
      <FeaturesSection />
      <PricingSection />
      <FAQSection />
      <FinalCTA />
      <Footer />
    </main>
  );
}
