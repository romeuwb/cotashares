import { ScrollSection } from "@/components/fx/ScrollSection";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturedListings from "@/components/FeaturedListings";
import HowItWorks from "@/components/HowItWorks";
import { StatsBand, DestinationsParallax, JourneyScroll, FinalCta } from "@/components/CinematicSections";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <ScrollSection><StatsBand /></ScrollSection>
        <ScrollSection><FeaturedListings /></ScrollSection>
        <ScrollSection><DestinationsParallax /></ScrollSection>
        <JourneyScroll />
        <ScrollSection><HowItWorks /></ScrollSection>
        <ScrollSection><FinalCta /></ScrollSection>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
