import { Navbar } from "@/app/features/marketing/components/Navbar";
import { Hero } from "@/app/features/marketing/components/Hero";
import { ProblemSection } from "@/app/features/marketing/components/ProblemSection";
import { SolutionSection } from "@/app/features/marketing/components/SolutionSection";
import { ProductPreview } from "@/app/features/marketing/components/ProductPreview";
import { FeaturesSection } from "@/app/features/marketing/components/FeaturesSection";
import { PricingSection } from "@/app/features/marketing/components/PricingSection";
import { FAQSection } from "@/app/features/marketing/components/FAQSection";
import { FinalCTA } from "@/app/features/marketing/components/FinalCTA";
import { Footer } from "@/app/features/marketing/components/Footer";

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
