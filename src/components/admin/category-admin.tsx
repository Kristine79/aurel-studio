"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Cat = { id: string; name: string; slug: string; description: string | null; _count: { products: number } };

type ActionResult = { error?: string; ok?: boolean; message?: string } | void;

export function CategoryAdmin({ categories, onCreate, onDelete }: {
  categories: Cat[];
  onCreate: (fd: FormData) => Promise<ActionResult>;
  onDelete: (id: string) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form className="border border-line bg-[#fcfbf8] p-6 space-y-4" action={(fd) => start(async () => {
          const res = await onCreate(fd);
          if (res?.error) { toast.error(res.error); return; }
          toast.success("Category created.");
          router.refresh();
        })}>
          <h3 className="font-serif text-2xl">Add category</h3>
          <label className="block"><span className="label">Name</span><input name="name" className="input-field" required /></label>
          <label className="block"><span className="label">Slug</span><input name="slug" className="input-field" placeholder="auto if blank" /></label>
          <label className="block"><span className="label">Description</span><textarea name="description" className="input-field min-h-[90px] py-3" /></label>
          <button className="btn-primary" disabled={pending}>{pending ? "Saving..." : "Create category"}</button>
        </form>
      </div>
      <div className="lg:col-span-7">
        <div className="border border-line bg-[#fcfbf8] overflow-x-auto">
          <table className="w-full text-sm min-w-[520px]">
            <thead><tr className="border-b border-line text-left text-[11px] tracking-[0.1em] uppercase text-muted">
              <th className="p-4 font-medium">Name</th><th className="p-4 font-medium">Slug</th><th className="p-4 font-medium">Products</th><th className="p-4 font-medium">Action</th>
            </tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="p-4">{c.name}</td>
                  <td className="p-4 text-muted">{c.slug}</td>
                  <td className="p-4 text-muted">{c._count.products}</td>
                  <td className="p-4">
                    <button className="text-xs uppercase tracking-[0.08em] underline underline-offset-4 text-[#8b2e2e]" disabled={pending}
                      onClick={() => start(async () => { if (!confirm("Delete category?")) return; const res = await onDelete(c.id); if (res?.error) toast.error(res.error); else { toast.success("Deleted."); router.refresh(); } })}>
                      Delete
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
