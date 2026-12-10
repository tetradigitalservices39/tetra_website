import type { Metadata } from "next";
import { OfflineApp } from "./OfflineApp";

export const metadata: Metadata = {
  title: "Tetra Offline",
  robots: { index: false, follow: false },
  manifest: "/offline.webmanifest",
};

/** Phone page that keeps working with no internet: lists are saved on the phone. */
export default function OfflinePage() {
  return <OfflineApp />;
}
