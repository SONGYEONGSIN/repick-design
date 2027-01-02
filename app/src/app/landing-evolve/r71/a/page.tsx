import type { Metadata } from "next";
import Header from "./Header";
import Footer from "./Footer";
import LandingClient from "./LandingClient";
import { RING } from "./styles";

export const metadata: Metadata = {
  title: "repick — Drag past the listing photo",
  description:
    "True Frame is a draggable before/after wipe between a seller's listing photo and repick's own inspection shot of the same camera — the condition grade and price recompute live as you drag.",
};

export default function Page() {
  return (
    <div id="top" className="min-h-screen bg-[#0B0B0F] text-white">
      <a
        href="#main-content"
        className={`${RING} sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0B0B0F]`}
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content">
        <LandingClient />
      </main>
      <Footer />
    </div>
  );
}
