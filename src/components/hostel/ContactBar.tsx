"use client";

import { useState } from "react";
import { Check, MessageCircle, Phone, Share2 } from "lucide-react";
import { IconSwap } from "@/components/ui/motion";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { toIntlPhone } from "@/lib/format";

type Channel = "call" | "whatsapp";

function logTap(hostelId: string, channel: Channel) {
  if (!supabaseConfigured) return;
  const supabase = createClient();
  void supabase.auth.getUser().then(({ data }) =>
    supabase.from("contact_events").insert({ hostel_id: hostelId, channel, user_id: data.user?.id ?? null }),
  );
}

export function ContactBar({
  hostelId,
  hostelName,
  phone,
  whatsapp,
  roomHint,
}: {
  hostelId: string;
  hostelName: string;
  phone: string | null;
  whatsapp: string | null;
  roomHint: string;
}) {
  const message = `Hi, I saw ${hostelName} on HostelHunt. Do you have a ${roomHint} space for the next academic year?`;
  const waHref = whatsapp ? `https://wa.me/${toIntlPhone(whatsapp)}?text=${encodeURIComponent(message)}` : null;
  const telHref = phone ? `tel:+${toIntlPhone(phone)}` : null;

  const [shared, setShared] = useState(false);
  const flash = () => {
    setShared(true);
    setTimeout(() => setShared(false), 1800);
  };

  const share = async () => {
    const url = window.location.href;
    const text = `${hostelName} on HostelHunt`;
    if (navigator.share) {
      try {
        await navigator.share({ title: text, url });
        flash();
        return;
      } catch (e) {
        // Person closed the share menu: do nothing. Other failures use WhatsApp.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}`, "_blank", "noopener");
    flash();
  };

  const btn = "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 font-bold";

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0">
      {/* Phones: WhatsApp is the widest button, on the right under the thumb. */}
      <div className="mx-auto flex max-w-6xl gap-2 md:flex-col-reverse">
        <button
          type="button"
          onClick={share}
          aria-label={shared ? "Shared" : "Share this hostel"}
          className={`${btn} min-w-12 flex-none border border-line px-3 md:flex-1 ${shared ? "text-success" : ""}`}
        >
          <IconSwap on={shared} from={<Share2 className="h-5 w-5" />} to={<Check className="h-5 w-5" strokeWidth={3} />} />
          <span className="hidden md:inline">{shared ? "Shared" : "Share"}</span>
        </button>
        {telHref && (
          <a href={telHref} onClick={() => logTap(hostelId, "call")} className={`${btn} border border-ink text-ink hover:bg-sand`}>
            <Phone className="h-5 w-5" aria-hidden="true" />
            Call
          </a>
        )}
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => logTap(hostelId, "whatsapp")}
            className={`${btn} flex-[2] bg-red text-paper hover:bg-red-dark`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            WhatsApp
          </a>
        )}
      </div>
      {phone && <p className="mt-2 hidden text-center text-sm text-muted md:block">Manager: {phone}</p>}
    </div>
  );
}
