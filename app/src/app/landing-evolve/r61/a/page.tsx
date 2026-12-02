import { BundleProvider } from "./components/BundleContext";
import TopNav from "./components/TopNav";
import Hero from "./components/Hero";
import ProductPreview from "./components/ProductPreview";
import ValueSplit from "./components/ValueSplit";
import SocialProof from "./components/SocialProof";
import ClosingCta from "./components/ClosingCta";

export const metadata = {
  title: "repick — Protect Bundle",
  description:
    "AI-matched, condition-graded, seller-verified secondhand electronics — with a protection bundle you price yourself.",
};

export default function Page() {
  return (
    <BundleProvider>
      <TopNav />
      <main>
        <Hero />
        <ProductPreview />
        <ValueSplit />
        <SocialProof />
        <ClosingCta />
      </main>
    </BundleProvider>
  );
}
