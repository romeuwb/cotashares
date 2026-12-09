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
        <StatsBand />
        <FeaturedListings />
        <DestinationsParallax />
        <JourneyScroll />
        <HowItWorks />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
