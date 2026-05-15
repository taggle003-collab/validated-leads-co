import PricingSection from "@/components/landing/PricingSection";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";

const Pricing = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20">
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
};

export default Pricing;