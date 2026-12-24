import type { Metadata } from "next";
import { ScheduleView } from "@/components/ScheduleView";

export const metadata: Metadata = {
  title: "Cut timings",
  description:
    "Apne area ke aaj aur kal ke load-shedding cut timings dekho, Karachi time (PKT), aur .ics calendar reminder download karo.",
};

export default function SchedulePage() {
  return <ScheduleView />;
}
