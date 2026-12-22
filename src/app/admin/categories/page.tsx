import { prisma } from "@/lib/prisma";
import { createCategoryAction, deleteCategoryAction } from "@/app/actions/admin";
import { CategoryAdmin } from "@/components/admin/category-admin";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  }).catch(() => []);

  return (
    <div>
      <h2 className="font-serif text-3xl mb-6">Categories</h2>
      <CategoryAdmin categories={categories} onCreate={createCategoryAction} onDelete={deleteCategoryAction} />
    </div>
  );
}
