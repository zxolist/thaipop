import { Hero } from "@/components/marketing/Hero";
import { ReviewsSection } from "@/components/marketing/ReviewsSection";
import { ShippingSection } from "@/components/marketing/ShippingSection";
import { StepsSection } from "@/components/marketing/StepsSection";
import { StoreSection } from "@/components/marketing/StoreSection";

export default function WelcomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Hero />
      <StoreSection />
      <StepsSection />
      <ShippingSection />
      <ReviewsSection />
    </div>
  );
}
