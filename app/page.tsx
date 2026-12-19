import Header from "./components/Header";
import Hero from "./components/Hero";
import CategoryGrid from "./components/CategoryGrid";
import MenCampaignHero from "./components/MenCampaignHero";
import MadeInItalySection from "./components/MadeInItalySection";
import GucciServicesSection from "./components/GucciServicesSection";
import CreateMethodSection from "./components/CreateMethodSection";
import IndustriesSection from "./components/IndustriesSection";
import ConceptLabSection from "./components/ConceptLabSection";
import FaqSection from "./components/FaqSection";
import StartProjectSection from "./components/StartProjectSection";
import Footer from "./components/Footer";
import DeferredHomeMotion from "./components/DeferredHomeMotion";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata = pageMetadata({
  title: "The Unboxing | Corporate Gifts & Branded Merchandise UAE",
  description:
    "Premium corporate gifting, employee welcome kits, branded merchandise and packaging solutions. UAE-based. Custom branding. Bulk orders.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <Header overlay />
      <main>
        <DeferredHomeMotion>
          <Hero />
          <CategoryGrid />
          <MenCampaignHero />
          <MadeInItalySection />
          <GucciServicesSection />
          <CreateMethodSection />
          <IndustriesSection />
          <ConceptLabSection />
          <FaqSection />
          <StartProjectSection />
        </DeferredHomeMotion>
      </main>
      <Footer />
    </>
  );
}
