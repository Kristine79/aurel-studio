"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateVariantStockAction } from "@/app/actions/admin";

type V = { id: string; sku: string; productName: string; color: string; size: string; stock: number; isActive: boolean };

export function InventoryTable({ variants }: { variants: V[] }) {
  return (
    <div className="overflow-x-auto border border-line bg-[#fcfbf8]">
      <table className="w-full text-sm min-w-[760px]">
        <thead>
          <tr className="border-b border-line text-left text-[11px] tracking-[0.1em] uppercase text-muted">
            <th className="p-4 font-medium">Product</th>
            <th className="p-4 font-medium">SKU</th>
            <th className="p-4 font-medium">Variant</th>
            <th className="p-4 font-medium">Stock</th>
            <th className="p-4 font-medium">Update</th>
          </tr>
        </thead>
        <tbody>
          {variants.map((v) => <Row key={v.id} v={v} />)}
        </tbody>
      </table>
    </div>
  );
}

function Row({ v }: { v: V }) {
  const [stock, setStock] = useState(String(v.stock));
  const [pending, start] = useTransition();
  return (
    <tr className="border-b border-line last:border-0">
      <td className="p-4">{v.productName}</td>
      <td className="p-4 text-muted">{v.sku}</td>
      <td className="p-4 text-muted">{v.color} / {v.size}</td>
      <td className="p-4">
        <span className={v.stock === 0 ? "text-[#8b2e2e]" : v.stock <= 5 ? "text-[#8a5a2b]" : "text-foreground"}>{v.stock}</span>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <input className="input-field !min-h-9 !py-1 w-24" type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} />
          <button
            className="btn-secondary !min-h-9 !px-3 !py-1"
            disabled={pending}
            onClick={() => start(async () => {
              const res = await updateVariantStockAction(v.id, Number(stock));
              if (res?.error) toast.error(res.error); else toast.success("Stock updated.");
            })}
          >
            {pending ? "..." : "Save"}
          </button>
        </div>
      </td>
    </tr>
  );
}
