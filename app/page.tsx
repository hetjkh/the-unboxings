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
import JsonLd from "./components/JsonLd";
import { homeFaqs } from "./data/faqs";
import { pageMetadata } from "@/lib/seo";
import { faqPageJsonLd } from "@/lib/structured-data";

export const revalidate = 60;

export const metadata = pageMetadata({
  title: "The Unboxing | Luxury Corporate Gifts & Branded Merchandise Dubai & UAE",
  description:
    "Luxury corporate gifting, bespoke executive gift sets, employee welcome kits, branded merchandise and custom packaging in Dubai, Abu Dhabi & the UAE.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <JsonLd data={faqPageJsonLd(homeFaqs)} />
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
