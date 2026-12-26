import ProductCard from "./ProductCard";
import { LISTINGS } from "../data/listings";

export default function ProductPreview() {
  return (
    <section id="product-preview" aria-labelledby="preview-heading" className="bg-white py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[30rem]">
          <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl">
            Every listing arrives pre-graded
          </h2>
          <p className="mt-3 text-base leading-[1.6] text-zinc-600">
            An AI match score, a condition grade, a verified seller, and the exact discount off
            original retail — on every card, before you click through.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LISTINGS.map((listing) => (
            <ProductCard key={listing.id} listing={listing} variant="full" />
          ))}
        </div>
      </div>
    </section>
  );
}
