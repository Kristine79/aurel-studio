import { DEMO_NOTICE } from "@/lib/constants";

export function DemoBanner() {
  return (
    <div className="border-b border-[#2a2a2a] bg-[#141414] px-4 py-2 text-center text-[11px] tracking-[0.18em] uppercase text-[#e8e4dd]">
      {DEMO_NOTICE}
    </div>
  );
}
