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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-emerald-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-900 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-emerald-700"
      >
        Skip to main content
      </a>
      <TopNav />
      <main id="main-content">
        <Hero />
        <ProductPreview />
        <ValueSplit />
        <SocialProof />
        <ClosingCta />
      </main>
    </BundleProvider>
  );
}
