import type { Metadata } from "next";
import { LiveMap } from "@/components/LiveMap";

export const metadata: Metadata = {
  title: "Live map",
  description:
    "Karachi ka power map: dekho kis area mein bijli hai aur kis mein nahi, aur apni report do.",
};

export default function MapPage() {
  return <LiveMap />;
}
