import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { updateProductAction, deleteProductAction } from "@/app/actions/admin";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

async function loadProduct(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { variants: { orderBy: [{ color: "asc" }, { size: "asc" }] } },
  });
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  let product: Awaited<ReturnType<typeof loadProduct>> = null;
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];
  let collections: Awaited<ReturnType<typeof prisma.collection.findMany>> = [];

  try {
    [product, categories, collections] = await Promise.all([
      loadProduct(id),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.collection.findMany({ orderBy: { name: "asc" } }),
    ]);
  } catch {
    // DB unavailable
  }

  if (!product) notFound();

  async function update(formData: FormData) {
    "use server";
    return updateProductAction(id, formData);
  }
  async function remove() {
    "use server";
    return deleteProductAction(id);
  }

  return (
    <div className="max-w-3xl">
      <h2 className="font-serif text-3xl mb-6">Edit product</h2>
      <ProductForm categories={categories} collections={collections} action={update} initial={product} onDelete={remove} />
      <div className="mt-10 border-t border-line pt-8">
        <h3 className="font-serif text-2xl mb-4">Variants (SKU)</h3>
        <div className="overflow-x-auto border border-line bg-[#fcfbf8]">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-line text-left text-[11px] tracking-[0.1em] uppercase text-muted">
                <th className="p-3 font-medium">SKU</th>
                <th className="p-3 font-medium">Color</th>
                <th className="p-3 font-medium">Size</th>
                <th className="p-3 font-medium">Price</th>
                <th className="p-3 font-medium">Stock</th>
              </tr>
            </thead>
            <tbody>
              {product.variants.map((v) => (
                <tr key={v.id} className="border-b border-line last:border-0">
                  <td className="p-3">{v.sku}</td>
                  <td className="p-3 text-muted">{v.color}</td>
                  <td className="p-3 text-muted">{v.size}</td>
                  <td className="p-3">{formatPrice(Number(v.price))}</td>
                  <td className="p-3">{v.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">Stock is managed in the Inventory section.</p>
      </div>
    </div>
  );
}
