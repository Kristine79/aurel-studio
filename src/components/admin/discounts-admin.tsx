"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createDiscountAction, toggleDiscountAction } from "@/app/actions/admin";

type D = { id: string; code: string; description: string | null; type: "PERCENT" | "FIXED"; value: number; minSubtotal: number | null; maxUses: number | null; usedCount: number; isActive: boolean };

export function DiscountsAdmin({ discounts }: { discounts: D[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form className="border border-line bg-[#fcfbf8] p-6 space-y-4" action={(fd) => start(async () => {
          const res = await createDiscountAction(fd);
          if (res?.error) { toast.error(res.error); return; }
          toast.success("Discount created.");
          router.refresh();
        })}>
          <h3 className="font-serif text-2xl">Create promo code</h3>
          <label className="block"><span className="label">Code</span><input name="code" className="input-field" required placeholder="WELCOME10" /></label>
          <label className="block"><span className="label">Description</span><input name="description" className="input-field" /></label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block"><span className="label">Type</span>
              <select name="type" className="input-field"><option value="PERCENT">Percent</option><option value="FIXED">Fixed (USD)</option></select>
            </label>
            <label className="block"><span className="label">Value</span><input name="value" type="number" step="0.01" min="0" className="input-field" required /></label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="block"><span className="label">Min subtotal</span><input name="minSubtotal" type="number" step="0.01" min="0" className="input-field" /></label>
            <label className="block"><span className="label">Max uses</span><input name="maxUses" type="number" min="1" className="input-field" /></label>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked className="accent-[#141414]" /> Active</label>
          <button className="btn-primary" disabled={pending}>{pending ? "Saving..." : "Create discount"}</button>
        </form>
      </div>
      <div className="lg:col-span-7">
        <div className="border border-line bg-[#fcfbf8] overflow-x-auto">
          <table className="w-full text-sm min-w-[620px]">
            <thead><tr className="border-b border-line text-left text-[11px] tracking-[0.1em] uppercase text-muted">
              <th className="p-4 font-medium">Code</th><th className="p-4 font-medium">Type</th><th className="p-4 font-medium">Value</th><th className="p-4 font-medium">Used</th><th className="p-4 font-medium">Status</th>
            </tr></thead>
            <tbody>
              {discounts.map((d) => (
                <tr key={d.id} className="border-b border-line last:border-0">
                  <td className="p-4"><p>{d.code}</p><p className="text-xs text-muted mt-1">{d.description}</p></td>
                  <td className="p-4 text-muted">{d.type}</td>
                  <td className="p-4">{d.type === "PERCENT" ? `${d.value}%` : `$${d.value.toFixed(2)}`}</td>
                  <td className="p-4 text-muted">{d.usedCount}{d.maxUses ? ` / ${d.maxUses}` : ""}</td>
                  <td className="p-4">
                    <button className="text-xs uppercase tracking-[0.08em] underline underline-offset-4"
                      disabled={pending}
                      onClick={() => start(async () => { await toggleDiscountAction(d.id, !d.isActive); router.refresh(); })}>
                      {d.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
