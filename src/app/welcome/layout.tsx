import { MarketingFooter } from "@/components/marketing/Footer";
import { MarketingHeader } from "@/components/marketing/Header";

export default function WelcomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-white">
      <MarketingHeader />
      <main className="pt-14">{children}</main>
      <MarketingFooter />
    </div>
  );
}
