"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { IconSwap } from "@/components/ui/motion";
import { syncSaved, toggleSaved, useSaved } from "@/lib/saved";

const filled = <Heart className="h-5 w-5 fill-red text-red" strokeWidth={2} />;
const empty = <Heart className="h-5 w-5" strokeWidth={2} />;

// Heart toggle. Saving morphs the outline into a filled heart with a small pop:
// the button itself confirms, no "Saved" message.
export function SaveButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const saved = useSaved().includes(slug);
  const [pop, setPop] = useState(0);
  return (
    <button
      type="button"
      onClick={() => {
        if (toggleSaved(slug)) setPop((n) => n + 1);
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      className={`flex h-11 w-11 items-center justify-center rounded-full ${className}`}
    >
      <span key={pop} className={pop ? "hh-pop inline-flex" : "inline-flex"}>
        <IconSwap on={saved} from={empty} to={filled} />
      </span>
    </button>
  );
}

// Header link to /saved with a count. Also syncs saves with the account once per load.
export function SavedLink() {
  const count = useSaved().length;
  useEffect(() => {
    void syncSaved();
  }, []);
  return (
    <Link
      href="/saved"
      aria-label={count ? `Saved hostels (${count})` : "Saved hostels"}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand"
    >
      <Heart className={`h-5 w-5 ${count ? "fill-red text-red" : ""}`} aria-hidden="true" />
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-paper">
          {count}
        </span>
      )}
    </Link>
  );
}
