// Lightswind UI "Focus Cards". The strip where the card under the pointer grows and the others make
// room is the original's. Each card is one real link here, opens on keyboard focus too, and holds
// drawn artwork instead of photos. On phones and tablets, where nothing can hover, every card shows its text.
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/components/lib/utils";

export interface FocusCardItem {
  id: string;
  title: string;
  description: string;
  /** Short fact in the open card, for example how many there are. */
  meta?: string;
  to: string;
  /** Artwork for the strip. It is told whether its card is open. */
  art: (open: boolean) => React.ReactNode;
  /** Small artwork for phones and tablets. */
  icon: React.ReactNode;
  /** Colours of the card. */
  className: string;
}

export interface FocusCardsProps {
  items: FocusCardItem[];
  className?: string;
}

const EASE = "duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none";

export const FocusCards = ({ items, className }: FocusCardsProps) => {
  const [active, setActive] = useState(0);

  return (
    <ul className={cn("flex flex-col gap-3 sm:grid sm:grid-cols-2 lg:flex lg:h-[400px] lg:flex-row", className)}>
      {items.map((item, index) => {
        const open = index === active;
        return (
          <li key={item.id} className={cn("relative min-w-0 lg:basis-0 lg:transition-[flex-grow]", EASE)} style={{ flexGrow: open ? 4 : 1 }}>
            <Link
              to={item.to}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className={cn("block h-full overflow-hidden rounded-3xl lg:absolute lg:inset-0", item.className)}
            >
              <span className="flex items-center gap-5 p-5 lg:hidden">
                <span aria-hidden="true">{item.icon}</span>
                <span className="min-w-0">
                  <span className="block font-display text-xl font-semibold">{item.title}</span>
                  <span className="mt-0.5 block text-base leading-snug">{item.description}</span>
                  {item.meta && <span className="mt-1 block text-sm font-semibold">{item.meta}</span>}
                </span>
              </span>

              <span className="hidden h-full lg:block">
                <span aria-hidden="true" className="absolute inset-x-0 top-10 flex justify-center">{item.art(open)}</span>
                <span className={cn("absolute inset-x-0 bottom-0 block p-5 transition-transform xl:p-7", EASE, !open && "translate-y-[92px]")}>
                  <span className="block whitespace-nowrap font-display text-xl font-semibold xl:text-2xl">{item.title}</span>
                  <span className={cn("block h-[92px] w-[300px] pt-1.5 transition-opacity", EASE, open ? "opacity-100" : "opacity-0")}>
                    <span className="block text-base leading-snug">{item.description}</span>
                    {item.meta && <span className="mt-2 block text-sm font-semibold">{item.meta}</span>}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default FocusCards;
