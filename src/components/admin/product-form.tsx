"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Category = { id: string; name: string };
type Collection = { id: string; name: string };
type Product = {
  id: string; name: string; slug: string; description: string; details?: string | null; materials?: string | null; care?: string | null;
  basePrice: number | string | { toString(): string }; categoryId: string; collectionId?: string | null; featured: boolean; isNew: boolean; isActive: boolean;
};

export function ProductForm({
  categories,
  collections,
  action,
  initial,
  onDelete,
}: {
  categories: Category[];
  collections: Collection[];
  action: (formData: FormData) => Promise<{ error?: string; ok?: boolean; message?: string } | void>;
  initial?: Product;
  onDelete?: () => Promise<{ error?: string; ok?: boolean; message?: string } | void>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, startDelete] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await action(formData);
      if (res && "error" in res && res.error) { toast.error(res.error); return; }
      toast.success(initial ? "Product updated." : "Product created.");
      router.push("/admin/products");
      router.refresh();
    });
  }

  function handleDelete() {
    if (!onDelete || !confirm("Delete or deactivate this product?")) return;
    startDelete(async () => {
      const res = await onDelete();
      if (res && "error" in res && res.error) { toast.error(res.error); return; }
      toast.success((res && "message" in res && res.message) || "Product removed.");
      router.push("/admin/products");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5 border border-line bg-[#fcfbf8] p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block md:col-span-2">
          <span className="label">Name *</span>
          <input name="name" className="input-field" required defaultValue={initial?.name || ""} />
        </label>
        <label className="block">
          <span className="label">Slug *</span>
          <input name="slug" className="input-field" required defaultValue={initial?.slug || ""} />
        </label>
        <label className="block">
          <span className="label">Base price (USD) *</span>
          <input name="basePrice" type="number" step="0.01" min="0" className="input-field" required defaultValue={initial ? Number(initial.basePrice) : ""} />
        </label>
        <label className="block">
          <span className="label">Category *</span>
          <select name="categoryId" className="input-field" required defaultValue={initial?.categoryId || ""}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="label">Collection</span>
          <select name="collectionId" className="input-field" defaultValue={initial?.collectionId || ""}>
            <option value="">None</option>
            {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="label">Description *</span>
        <textarea name="description" className="input-field min-h-[140px] py-3" required defaultValue={initial?.description || ""} />
      </label>
      <div className="grid gap-5 md:grid-cols-3">
        <label className="block">
          <span className="label">Details</span>
          <textarea name="details" className="input-field min-h-[100px] py-3" defaultValue={initial?.details || ""} />
        </label>
        <label className="block">
          <span className="label">Materials</span>
          <textarea name="materials" className="input-field min-h-[100px] py-3" defaultValue={initial?.materials || ""} />
        </label>
        <label className="block">
          <span className="label">Care</span>
          <textarea name="care" className="input-field min-h-[100px] py-3" defaultValue={initial?.care || ""} />
        </label>
      </div>
      <div className="flex flex-wrap gap-6 pt-2">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={initial?.featured} className="accent-[#141414]" /> Featured</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isNew" defaultChecked={initial?.isNew} className="accent-[#141414]" /> New arrival</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} className="accent-[#141414]" /> Active</label>
      </div>
      <div className="flex flex-wrap gap-3 pt-4 border-t border-line">
        <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving..." : initial ? "Save changes" : "Create product"}</button>
        <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
        {initial && onDelete && (
          <button type="button" onClick={handleDelete} disabled={deleting} className="ml-auto text-xs tracking-[0.1em] uppercase text-[#8b2e2e] underline underline-offset-4">
            {deleting ? "Removing..." : "Delete / Deactivate"}
          </button>
        )}
      </div>
    </form>
  );
}
