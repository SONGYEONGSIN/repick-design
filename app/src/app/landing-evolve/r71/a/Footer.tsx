import { AtSign, Mail, MessageCircle } from "lucide-react";
import { CAPTION, ICON_BUTTON, INLINE_LINK } from "./styles";

const columns = [
  {
    heading: "Marketplace",
    links: ["Browse listings", "Sell your gear", "How grading works", "Pricing"],
  },
  {
    heading: "Trust",
    links: ["Inspection standards", "Return policy", "Verification badges"],
  },
  {
    heading: "Company",
    links: ["About repick", "Careers", "Press"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <p className="text-base font-extrabold tracking-[-0.01em] text-white">repick</p>
            <p className="mt-2 max-w-[140px] text-sm leading-[1.6] text-zinc-400">
              Secondhand camera gear, graded against its own inspection photo.
            </p>
            <div className="mt-4 flex gap-2">
              <a href="#" className={ICON_BUTTON} aria-label="Message repick">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#" className={ICON_BUTTON} aria-label="repick's handle">
                <AtSign className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#" className={ICON_BUTTON} aria-label="Email repick">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.heading}>
              <p className={CAPTION}>{col.heading}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className={`${INLINE_LINK} text-sm text-zinc-400`}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-12 text-xs text-zinc-400">© repick. A secondhand camera marketplace.</p>
      </div>
    </footer>
  );
}
