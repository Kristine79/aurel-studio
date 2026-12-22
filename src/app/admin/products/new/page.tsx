import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { createProductAction } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];
  let collections: Awaited<ReturnType<typeof prisma.collection.findMany>> = [];
  try {
    [categories, collections] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.collection.findMany({ orderBy: { name: "asc" } }),
    ]);
  } catch {
    // DB unavailable
  }

  return (
    <div className="max-w-3xl">
      <h2 className="font-serif text-3xl mb-6">New product</h2>
      <ProductForm categories={categories} collections={collections} action={createProductAction} />
    </div>
  );
}
