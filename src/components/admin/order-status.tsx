"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateOrderStatusAction } from "@/app/actions/admin";

const statuses = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export function AdminOrderStatus({ orderId, current }: { orderId: string; current: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <select
      className="input-field !min-h-9 !w-auto !py-1 text-xs"
      defaultValue={current}
      disabled={pending}
      onChange={(e) => start(async () => {
        const res = await updateOrderStatusAction(orderId, e.target.value);
        if (res?.error) toast.error(res.error);
        else { toast.success("Order status updated."); router.refresh(); }
      })}
    >
      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}
