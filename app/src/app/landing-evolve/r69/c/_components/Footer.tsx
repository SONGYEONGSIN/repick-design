import { PRODUCT } from "../lib/data";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs font-normal text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
        <p>{PRODUCT.brand} — resale for decommissioned fleet hardware.</p>
        <p>Batch condition data shown here is for illustration.</p>
      </div>
    </footer>
  );
}
