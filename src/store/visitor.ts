"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { VisitorInfo } from "@/lib/offer";

export type PopupView = "form" | "unlocked" | "expired" | "welcome";

interface VisitorState {
  info: VisitorInfo | null;
  checkedAt: number;
  popupOpen: boolean;
  view: PopupView;

  openOffer: () => void;
  show: (view: PopupView) => void;
  close: () => void;
  /** Save the number (Leads) and learn whether they are new / returning / customer. */
  submit: (phone: string, interest?: string, source?: string) => Promise<VisitorInfo | { error: string }>;
}

export const useVisitor = create<VisitorState>()(
  persist(
    (set) => ({
      info: null,
      checkedAt: 0,
      popupOpen: false,
      view: "form",

      openOffer: () => set({ popupOpen: true, view: "form" }),
      show: (view) => set({ popupOpen: true, view }),
      close: () => set({ popupOpen: false }),

      submit: async (phone, interest, source = "offer-popup") => {
        try {
          const res = await fetch("/api/lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone, interest, source }),
          });
          const data = await res.json();
          if (!data.ok) return { error: data.error ?? "Please try again." };
          const info = data.visitor as VisitorInfo;
          set({ info, checkedAt: Date.now() });
          return info;
        } catch {
          return { error: "Network problem — please try again." };
        }
      },
    }),
    {
      name: "tetra-visitor",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ info: s.info, checkedAt: s.checkedAt }),
    }
  )
);

/** True once the saved number (if any) has been read from this browser. */
export function useVisitorHydrated() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (useVisitor.persist.hasHydrated()) setDone(true);
    return useVisitor.persist.onFinishHydration(() => setDone(true));
  }, []);
  return done;
}

/** 10% OFF applies once we know the number and they have never bought. */
export const selectOfferActive = (s: VisitorState) => Boolean(s.info?.eligible);
