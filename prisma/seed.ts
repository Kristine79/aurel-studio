import { PrismaClient, DiscountType, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const img = (id: string, w = 1200, h = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

async function main() {
  console.log("Seeding AUREL STUDIO...");

  // Clean in dependency order
  await prisma.paymentEvent.deleteMany();
  await prisma.orderDiscount.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.discountCode.deleteMany();
  await prisma.address.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const customerPassword = await bcrypt.hash("Customer123!", 10);

  await prisma.user.createMany({
    data: [
      {
        name: "Aurel Admin",
        email: "admin@aurelstudio.com",
        passwordHash: adminPassword,
        role: Role.ADMIN,
        emailVerified: new Date(),
      },
      {
        name: "Claire Bennett",
        email: "claire@example.com",
        passwordHash: customerPassword,
        role: Role.CUSTOMER,
        emailVerified: new Date(),
      },
    ],
  });

  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Outerwear", slug: "outerwear", description: "Structured coats and jackets for every season.", imageUrl: img("photo-1539533018447-63fcce2678e3") } }),
    prisma.category.create({ data: { name: "Dresses", slug: "dresses", description: "Refined silhouettes for day and evening.", imageUrl: img("photo-1595777457583-95e059d581b8") } }),
    prisma.category.create({ data: { name: "Knitwear", slug: "knitwear", description: "Soft textures in natural fibers.", imageUrl: img("photo-1576871337622-98d48d1cf531") } }),
    prisma.category.create({ data: { name: "Shirts & Blouses", slug: "shirts-blouses", description: "Crisp staples with quiet detail.", imageUrl: img("photo-1598554747436-c9293d6a588f") } }),
    prisma.category.create({ data: { name: "Trousers", slug: "trousers", description: "Tailored lines and relaxed forms.", imageUrl: img("photo-1624378439575-d8705ad7ae80") } }),
    prisma.category.create({ data: { name: "Accessories", slug: "accessories", description: "Finishing pieces with lasting character.", imageUrl: img("photo-1584917865442-de89df76afd3") } }),
  ]);
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const collections = await Promise.all([
    prisma.collection.create({ data: { name: "The Spring Edit", slug: "spring-edit", description: "Light layers and clean lines for the new season.", imageUrl: img("photo-1529139574466-a303027c1d8b", 1600, 1000), heroImageUrl: img("photo-1529139574466-a303027c1d8b", 1800, 1200), featured: true } }),
    prisma.collection.create({ data: { name: "Modern Essentials", slug: "modern-essentials", description: "The foundation of a considered wardrobe.", imageUrl: img("photo-1490481651871-ab68de25d43d", 1600, 1000), heroImageUrl: img("photo-1490481651871-ab68de25d43d", 1800, 1200), featured: true } }),
    prisma.collection.create({ data: { name: "Evening Ease", slug: "evening-ease", description: "Quiet confidence after dark.", imageUrl: img("photo-1566174053879-31528523f8ae", 1600, 1000), heroImageUrl: img("photo-1566174053879-31528523f8ae", 1800, 1200), featured: false } }),
  ]);
  const col = Object.fromEntries(collections.map((c) => [c.slug, c]));

  type P = {
    name: string; slug: string; description: string; details?: string; materials?: string; care?: string;
    basePrice: number; category: string; collection?: string; featured?: boolean; isNew?: boolean;
    images: { url: string; alt: string }[];
    variants: { sku: string; size: string; color: string; colorHex?: string; price: number; stock: number }[];
  };

  const products: P[] = [
    {
      name: "The Wool Tailored Coat",
      slug: "wool-tailored-coat",
      description: "A longline coat cut from a structured wool blend. Clean shoulders, a sharp lapel, and a silhouette that moves with ease. The kind of piece that defines a wardrobe.",
      details: "Relaxed longline fit. Double-breasted front. Two side pockets. Fully lined.",
      materials: "70% wool, 30% polyester. Lining: 100% viscose.",
      care: "Dry clean only.",
      basePrice: 320, category: "outerwear", collection: "modern-essentials", featured: true, isNew: true,
      images: [
        { url: img("photo-1539533018447-63fcce2678e3"), alt: "Wool tailored coat front view" },
        { url: img("photo-1548624149-f9b1859aa7d0"), alt: "Wool tailored coat styled" },
      ],
      variants: [
        { sku: "AU-COAT-001-BLK-XS", size: "XS", color: "Black", colorHex: "#1a1a1a", price: 320, stock: 8 },
        { sku: "AU-COAT-001-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 320, stock: 12 },
        { sku: "AU-COAT-001-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 320, stock: 10 },
        { sku: "AU-COAT-001-BLK-L", size: "L", color: "Black", colorHex: "#1a1a1a", price: 320, stock: 6 },
        { sku: "AU-COAT-001-CAM-S", size: "S", color: "Camel", colorHex: "#c4a882", price: 320, stock: 7 },
        { sku: "AU-COAT-001-CAM-M", size: "M", color: "Camel", colorHex: "#c4a882", price: 320, stock: 5 },
      ],
    },
    {
      name: "Linen Blend Midi Dress",
      slug: "linen-blend-midi-dress",
      description: "An effortless midi dress in a breathable linen blend. A gentle A-line shape with a square neckline and a calm, fluid drape.",
      details: "Midi length. Square neckline. Sleeveless. Hidden side zip.",
      materials: "55% linen, 45% viscose.",
      care: "Machine wash cold. Line dry.",
      basePrice: 165, category: "dresses", collection: "spring-edit", featured: true, isNew: true,
      images: [
        { url: img("photo-1595777457583-95e059d581b8"), alt: "Linen midi dress front" },
        { url: img("photo-1496747611176-843222e1e57c"), alt: "Linen midi dress detail" },
      ],
      variants: [
        { sku: "AU-DRS-001-IVR-XS", size: "XS", color: "Ivory", colorHex: "#efe9df", price: 165, stock: 10 },
        { sku: "AU-DRS-001-IVR-S", size: "S", color: "Ivory", colorHex: "#efe9df", price: 165, stock: 14 },
        { sku: "AU-DRS-001-IVR-M", size: "M", color: "Ivory", colorHex: "#efe9df", price: 165, stock: 9 },
        { sku: "AU-DRS-001-IVR-L", size: "L", color: "Ivory", colorHex: "#efe9df", price: 165, stock: 4 },
      ],
    },
    {
      name: "Cashmere Crewneck Sweater",
      slug: "cashmere-crewneck-sweater",
      description: "A luxuriously soft crewneck knitted from pure cashmere. Relaxed through the body with ribbed trims for a refined finish.",
      details: "Relaxed fit. Ribbed collar, cuffs and hem.",
      materials: "100% cashmere.",
      care: "Hand wash cold or dry clean.",
      basePrice: 240, category: "knitwear", collection: "modern-essentials", featured: true,
      images: [
        { url: img("photo-1576871337622-98d48d1cf531"), alt: "Cashmere sweater" },
        { url: img("photo-1434389677669-e08b4cac3105"), alt: "Cashmere sweater styled" },
      ],
      variants: [
        { sku: "AU-KNT-001-OAT-S", size: "S", color: "Oatmeal", colorHex: "#d8cfc0", price: 240, stock: 11 },
        { sku: "AU-KNT-001-OAT-M", size: "M", color: "Oatmeal", colorHex: "#d8cfc0", price: 240, stock: 8 },
        { sku: "AU-KNT-001-OAT-L", size: "L", color: "Oatmeal", colorHex: "#d8cfc0", price: 240, stock: 6 },
        { sku: "AU-KNT-001-GRY-S", size: "S", color: "Grey", colorHex: "#9a9a96", price: 240, stock: 5 },
        { sku: "AU-KNT-001-GRY-M", size: "M", color: "Grey", colorHex: "#9a9a96", price: 240, stock: 7 },
      ],
    },
    {
      name: "Silk Button Blouse",
      slug: "silk-button-blouse",
      description: "A fluid silk blouse with a concealed button placket and a soft collar. An understated staple that elevates any look.",
      details: "Relaxed fit. Concealed front buttons. Long sleeves with button cuffs.",
      materials: "100% mulberry silk.",
      care: "Dry clean recommended.",
      basePrice: 195, category: "shirts-blouses", collection: "modern-essentials", featured: true,
      images: [
        { url: img("photo-1598554747436-c9293d6a588f"), alt: "Silk blouse" },
        { url: img("photo-1564257631407-4deb1f99d992"), alt: "Silk blouse detail" },
      ],
      variants: [
        { sku: "AU-BLS-001-WHT-XS", size: "XS", color: "White", colorHex: "#f5f3ee", price: 195, stock: 9 },
        { sku: "AU-BLS-001-WHT-S", size: "S", color: "White", colorHex: "#f5f3ee", price: 195, stock: 13 },
        { sku: "AU-BLS-001-WHT-M", size: "M", color: "White", colorHex: "#f5f3ee", price: 195, stock: 10 },
        { sku: "AU-BLS-001-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 195, stock: 6 },
        { sku: "AU-BLS-001-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 195, stock: 8 },
      ],
    },
    {
      name: "Tailored Wide-Leg Trouser",
      slug: "tailored-wide-leg-trouser",
      description: "High-waisted trousers with a wide, flowing leg. Pressed pleats and a clean waistband create a long, elegant line.",
      details: "High rise. Wide leg. Front pleats. Side pockets.",
      materials: "63% polyester, 32% viscose, 5% elastane.",
      care: "Dry clean or gentle machine wash cold.",
      basePrice: 145, category: "trousers", collection: "modern-essentials", featured: false, isNew: true,
      images: [
        { url: img("photo-1624378439575-d8705ad7ae80"), alt: "Wide leg trousers" },
        { url: img("photo-1509631179647-0177331693ae"), alt: "Wide leg trousers styled" },
      ],
      variants: [
        { sku: "AU-TRS-001-BLK-XS", size: "XS", color: "Black", colorHex: "#1a1a1a", price: 145, stock: 7 },
        { sku: "AU-TRS-001-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 145, stock: 15 },
        { sku: "AU-TRS-001-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 145, stock: 12 },
        { sku: "AU-TRS-001-BLK-L", size: "L", color: "Black", colorHex: "#1a1a1a", price: 145, stock: 5 },
        { sku: "AU-TRS-001-SND-S", size: "S", color: "Sand", colorHex: "#d6c9b3", price: 145, stock: 6 },
        { sku: "AU-TRS-001-SND-M", size: "M", color: "Sand", colorHex: "#d6c9b3", price: 145, stock: 4 },
      ],
    },
    {
      name: "The Relaxed Trench",
      slug: "relaxed-trench-coat",
      description: "A modern trench in water-resistant cotton. Relaxed proportions, a belted waist, and signature storm flap detailing.",
      details: "Relaxed fit. Belted waist. Storm flap. Fully lined.",
      materials: "100% cotton. Lining: 100% cotton.",
      care: "Dry clean only.",
      basePrice: 290, category: "outerwear", collection: "spring-edit", featured: false, isNew: true,
      images: [
        { url: img("photo-1591047139829-d91aecb6caea"), alt: "Relaxed trench coat" },
        { url: img("photo-1544022613-e87ca75a784a"), alt: "Trench coat detail" },
      ],
      variants: [
        { sku: "AU-COAT-002-STN-S", size: "S", color: "Stone", colorHex: "#d2c8b8", price: 290, stock: 6 },
        { sku: "AU-COAT-002-STN-M", size: "M", color: "Stone", colorHex: "#d2c8b8", price: 290, stock: 8 },
        { sku: "AU-COAT-002-STN-L", size: "L", color: "Stone", colorHex: "#d2c8b8", price: 290, stock: 3 },
      ],
    },
    {
      name: "Satin Slip Dress",
      slug: "satin-slip-dress",
      description: "A fluid slip dress in lustrous satin. Delicate straps and a bias cut that skims the body beautifully.",
      details: "Midi length. Bias cut. Adjustable straps. Unlined.",
      materials: "100% polyester satin.",
      care: "Hand wash cold. Do not tumble dry.",
      basePrice: 175, category: "dresses", collection: "evening-ease", featured: false,
      images: [
        { url: img("photo-1566174053879-31528523f8ae"), alt: "Satin slip dress" },
        { url: img("photo-1572804013309-59a88b7e92f1"), alt: "Satin slip dress styled" },
      ],
      variants: [
        { sku: "AU-DRS-002-CHM-XS", size: "XS", color: "Champagne", colorHex: "#e8dcc8", price: 175, stock: 5 },
        { sku: "AU-DRS-002-CHM-S", size: "S", color: "Champagne", colorHex: "#e8dcc8", price: 175, stock: 9 },
        { sku: "AU-DRS-002-CHM-M", size: "M", color: "Champagne", colorHex: "#e8dcc8", price: 175, stock: 7 },
        { sku: "AU-DRS-002-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 175, stock: 10 },
        { sku: "AU-DRS-002-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 175, stock: 8 },
      ],
    },
    {
      name: "Fine Merino Cardigan",
      slug: "fine-merino-cardigan",
      description: "A lightweight merino cardigan with a clean V-neck and horn-effect buttons. Perfect for layering across seasons.",
      details: "Regular fit. V-neck. Button front. Ribbed trims.",
      materials: "100% extra-fine merino wool.",
      care: "Hand wash cold. Reshape while damp.",
      basePrice: 155, category: "knitwear", collection: "spring-edit", featured: false, isNew: true,
      images: [
        { url: img("photo-1434389677669-e08b4cac3105"), alt: "Merino cardigan" },
        { url: img("photo-1515886657613-9f3515b0c78f"), alt: "Cardigan styled" },
      ],
      variants: [
        { sku: "AU-KNT-002-CRM-S", size: "S", color: "Cream", colorHex: "#efe8d8", price: 155, stock: 12 },
        { sku: "AU-KNT-002-CRM-M", size: "M", color: "Cream", colorHex: "#efe8d8", price: 155, stock: 10 },
        { sku: "AU-KNT-002-CRM-L", size: "L", color: "Cream", colorHex: "#efe8d8", price: 155, stock: 6 },
        { sku: "AU-KNT-002-NVY-M", size: "M", color: "Navy", colorHex: "#2c3444", price: 155, stock: 7 },
      ],
    },
    {
      name: "Poplin Oversized Shirt",
      slug: "poplin-oversized-shirt",
      description: "A crisp cotton poplin shirt with an intentionally oversized cut. Dropped shoulders and a curved hem for relaxed polish.",
      details: "Oversized fit. Point collar. Button front. Curved hem.",
      materials: "100% organic cotton poplin.",
      care: "Machine wash at 30°C. Iron on medium heat.",
      basePrice: 110, category: "shirts-blouses", collection: "spring-edit", featured: false, isNew: true,
      images: [
        { url: img("photo-1525507119028-ed4c629a60a3"), alt: "Oversized poplin shirt" },
        { url: img("photo-1598554747436-c9293d6a588f"), alt: "Poplin shirt detail" },
      ],
      variants: [
        { sku: "AU-SHT-001-WHT-S", size: "S", color: "White", colorHex: "#f5f3ee", price: 110, stock: 14 },
        { sku: "AU-SHT-001-WHT-M", size: "M", color: "White", colorHex: "#f5f3ee", price: 110, stock: 16 },
        { sku: "AU-SHT-001-WHT-L", size: "L", color: "White", colorHex: "#f5f3ee", price: 110, stock: 9 },
        { sku: "AU-SHT-001-BLU-S", size: "S", color: "Light Blue", colorHex: "#c9d7e3", price: 110, stock: 8 },
        { sku: "AU-SHT-001-BLU-M", size: "M", color: "Light Blue", colorHex: "#c9d7e3", price: 110, stock: 7 },
      ],
    },
    {
      name: "Pleated Midi Skirt",
      slug: "pleated-midi-skirt",
      description: "A softly pleated midi skirt that catches the light with every step. Elasticated waist for comfort, elegant movement throughout.",
      details: "Midi length. Elasticated waistband. All-over pleats. Lined.",
      materials: "100% recycled polyester.",
      care: "Machine wash cold on gentle cycle.",
      basePrice: 130, category: "trousers", collection: "evening-ease", featured: false,
      images: [
        { url: img("photo-1583496661160-fb5886a0aaaa"), alt: "Pleated midi skirt" },
        { url: img("photo-1515886657613-9f3515b0c78f"), alt: "Pleated skirt styled" },
      ],
      variants: [
        { sku: "AU-SKT-001-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 130, stock: 10 },
        { sku: "AU-SKT-001-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 130, stock: 8 },
        { sku: "AU-SKT-001-BLK-L", size: "L", color: "Black", colorHex: "#1a1a1a", price: 130, stock: 5 },
      ],
    },
    {
      name: "Leather Minimal Tote",
      slug: "leather-minimal-tote",
      description: "A structured tote in smooth vegetable-tanned leather. Clean lines, generous capacity, and handles designed for shoulder carry.",
      details: "One main compartment. Interior slip pocket. Magnetic closure. Handle drop: 25cm.",
      materials: "100% cow leather. Cotton lining.",
      care: "Wipe clean with a soft dry cloth.",
      basePrice: 260, category: "accessories", collection: "modern-essentials", featured: true,
      images: [
        { url: img("photo-1584917865442-de89df76afd3"), alt: "Leather tote bag" },
        { url: img("photo-1566150905458-1bf1fc113f0d"), alt: "Leather tote detail" },
      ],
      variants: [
        { sku: "AU-ACC-001-TAN-OS", size: "OS", color: "Tan", colorHex: "#b68a5b", price: 260, stock: 12 },
        { sku: "AU-ACC-001-BLK-OS", size: "OS", color: "Black", colorHex: "#1a1a1a", price: 260, stock: 15 },
      ],
    },
    {
      name: "Structured Blazer",
      slug: "structured-blazer",
      description: "A sharply tailored blazer with a single-button closure. Strong shoulders balanced by a nipped waist for a confident silhouette.",
      details: "Tailored fit. Single button. Notch lapel. Two flap pockets.",
      materials: "68% polyester, 29% viscose, 3% elastane.",
      care: "Dry clean only.",
      basePrice: 210, category: "outerwear", collection: "modern-essentials", featured: false,
      images: [
        { url: img("photo-1591369822096-ffd140ec948f"), alt: "Structured blazer" },
        { url: img("photo-1539533018447-63fcce2678e3"), alt: "Blazer styled" },
      ],
      variants: [
        { sku: "AU-BLZ-001-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 210, stock: 9 },
        { sku: "AU-BLZ-001-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 210, stock: 11 },
        { sku: "AU-BLZ-001-BLK-L", size: "L", color: "Black", colorHex: "#1a1a1a", price: 210, stock: 4 },
        { sku: "AU-BLZ-001-IVR-S", size: "S", color: "Ivory", colorHex: "#efe9df", price: 210, stock: 6 },
        { sku: "AU-BLZ-001-IVR-M", size: "M", color: "Ivory", colorHex: "#efe9df", price: 210, stock: 5 },
      ],
    },
    {
      name: "Cotton Poplin Midi Dress",
      slug: "cotton-poplin-midi-dress",
      description: "A voluminous midi dress in crisp cotton poplin. Gathered seams and a fitted bodice create a romantic, modern shape.",
      details: "Midi length. Fitted bodice. Full skirt. Side pockets.",
      materials: "100% organic cotton.",
      care: "Machine wash at 30°C.",
      basePrice: 185, category: "dresses", collection: "spring-edit", featured: false, isNew: true,
      images: [
        { url: img("photo-1515372039744-b8f02a3ae446"), alt: "Cotton poplin midi dress" },
        { url: img("photo-1595777457583-95e059d581b8"), alt: "Poplin dress detail" },
      ],
      variants: [
        { sku: "AU-DRS-003-WHT-S", size: "S", color: "White", colorHex: "#f5f3ee", price: 185, stock: 8 },
        { sku: "AU-DRS-003-WHT-M", size: "M", color: "White", colorHex: "#f5f3ee", price: 185, stock: 10 },
        { sku: "AU-DRS-003-WHT-L", size: "L", color: "White", colorHex: "#f5f3ee", price: 185, stock: 4 },
      ],
    },
    {
      name: "Wool Blend Relaxed Trouser",
      slug: "wool-blend-relaxed-trouser",
      description: "Relaxed trousers in a soft wool blend with a tapered leg. An elasticated back waist brings ease to tailored dressing.",
      details: "Relaxed tapered fit. Elasticated back waist. Pressed crease.",
      materials: "54% polyester, 44% wool, 2% elastane.",
      care: "Dry clean recommended.",
      basePrice: 135, category: "trousers", collection: "modern-essentials", featured: false,
      images: [
        { url: img("photo-1509631179647-0177331693ae"), alt: "Wool blend trousers" },
        { url: img("photo-1624378439575-d8705ad7ae80"), alt: "Trousers detail" },
      ],
      variants: [
        { sku: "AU-TRS-002-GRY-S", size: "S", color: "Charcoal", colorHex: "#4a4a4a", price: 135, stock: 10 },
        { sku: "AU-TRS-002-GRY-M", size: "M", color: "Charcoal", colorHex: "#4a4a4a", price: 135, stock: 12 },
        { sku: "AU-TRS-002-GRY-L", size: "L", color: "Charcoal", colorHex: "#4a4a4a", price: 135, stock: 7 },
      ],
    },
    {
      name: "Silk Neck Scarf",
      slug: "silk-neck-scarf",
      description: "A square silk scarf with a subtle tonal print. The finishing touch that brings quiet character to any outfit.",
      details: "70 x 70 cm. Rolled edges.",
      materials: "100% silk twill.",
      care: "Dry clean only.",
      basePrice: 85, category: "accessories", collection: "spring-edit", featured: false,
      images: [
        { url: img("photo-1601924994987-69e26d50dc26"), alt: "Silk neck scarf" },
        { url: img("photo-1584917865442-de89df76afd3"), alt: "Scarf styled" },
      ],
      variants: [
        { sku: "AU-ACC-002-SND-OS", size: "OS", color: "Sand Print", colorHex: "#d6c9b3", price: 85, stock: 20 },
        { sku: "AU-ACC-002-NVY-OS", size: "OS", color: "Navy Print", colorHex: "#2c3444", price: 85, stock: 14 },
      ],
    },
    {
      name: "Ribbed Knit Tank",
      slug: "ribbed-knit-tank",
      description: "A refined ribbed tank with a high neckline. A versatile layering piece crafted in a stretch cotton blend.",
      details: "Slim fit. High neck. Sleeveless.",
      materials: "95% cotton, 5% elastane.",
      care: "Machine wash cold.",
      basePrice: 65, category: "knitwear", collection: "modern-essentials", featured: false,
      images: [
        { url: img("photo-1515886657613-9f3515b0c78f"), alt: "Ribbed knit tank" },
        { url: img("photo-1434389677669-e08b4cac3105"), alt: "Knit tank styled" },
      ],
      variants: [
        { sku: "AU-KNT-003-WHT-S", size: "S", color: "White", colorHex: "#f5f3ee", price: 65, stock: 18 },
        { sku: "AU-KNT-003-WHT-M", size: "M", color: "White", colorHex: "#f5f3ee", price: 65, stock: 20 },
        { sku: "AU-KNT-003-WHT-L", size: "L", color: "White", colorHex: "#f5f3ee", price: 65, stock: 11 },
        { sku: "AU-KNT-003-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 65, stock: 15 },
        { sku: "AU-KNT-003-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 65, stock: 14 },
      ],
    },
    {
      name: "Draped Evening Dress",
      slug: "draped-evening-dress",
      description: "An elegant evening dress with soft draping through the bodice and a floor-grazing skirt. Understated glamour for special occasions.",
      details: "Maxi length. Draped bodice. Concealed back zip. Lined.",
      materials: "100% polyester.",
      care: "Dry clean only.",
      basePrice: 245, category: "dresses", collection: "evening-ease", featured: false,
      images: [
        { url: img("photo-1566174053879-31528523f8ae"), alt: "Draped evening dress" },
        { url: img("photo-1539008835657-9e8e9680c956"), alt: "Evening dress detail" },
      ],
      variants: [
        { sku: "AU-DRS-004-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 245, stock: 6 },
        { sku: "AU-DRS-004-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 245, stock: 5 },
        { sku: "AU-DRS-004-BRG-S", size: "S", color: "Burgundy", colorHex: "#5a2f3a", price: 245, stock: 4 },
        { sku: "AU-DRS-004-BRG-M", size: "M", color: "Burgundy", colorHex: "#5a2f3a", price: 245, stock: 3 },
      ],
    },
    {
      name: "Cropped Cotton Jacket",
      slug: "cropped-cotton-jacket",
      description: "A boxy cropped jacket in structured cotton. Minimal detailing and a clean collarless neckline for a contemporary edge.",
      details: "Cropped boxy fit. Collarless. Hidden snap buttons. Lined.",
      materials: "100% cotton.",
      care: "Machine wash cold.",
      basePrice: 175, category: "outerwear", collection: "spring-edit", featured: false, isNew: true,
      images: [
        { url: img("photo-1544022613-e87ca75a784a"), alt: "Cropped cotton jacket" },
        { url: img("photo-1591047139829-d91aecb6caea"), alt: "Cropped jacket styled" },
      ],
      variants: [
        { sku: "AU-JKT-001-ECR-S", size: "S", color: "Ecru", colorHex: "#e7dfcf", price: 175, stock: 7 },
        { sku: "AU-JKT-001-ECR-M", size: "M", color: "Ecru", colorHex: "#e7dfcf", price: 175, stock: 9 },
        { sku: "AU-JKT-001-ECR-L", size: "L", color: "Ecru", colorHex: "#e7dfcf", price: 175, stock: 5 },
      ],
    },
    {
      name: "Linen Straight Trouser",
      slug: "linen-straight-trouser",
      description: "Lightweight linen trousers with a straight leg and mid-rise waist. The warm-weather essential for effortless dressing.",
      details: "Mid rise. Straight leg. Side pockets. Zip fly.",
      materials: "100% linen.",
      care: "Machine wash cold. Warm iron if needed.",
      basePrice: 120, category: "trousers", collection: "spring-edit", featured: false, isNew: true,
      images: [
        { url: img("photo-1594938298603-c8148c4dae35"), alt: "Linen straight trousers" },
        { url: img("photo-1509631179647-0177331693ae"), alt: "Linen trousers styled" },
      ],
      variants: [
        { sku: "AU-TRS-003-WHT-S", size: "S", color: "White", colorHex: "#f5f3ee", price: 120, stock: 9 },
        { sku: "AU-TRS-003-WHT-M", size: "M", color: "White", colorHex: "#f5f3ee", price: 120, stock: 11 },
        { sku: "AU-TRS-003-WHT-L", size: "L", color: "White", colorHex: "#f5f3ee", price: 120, stock: 6 },
        { sku: "AU-TRS-003-BGE-M", size: "M", color: "Beige", colorHex: "#d8ccb8", price: 120, stock: 5 },
      ],
    },
    {
      name: "Leather Belt",
      slug: "leather-belt-minimal",
      description: "A minimal leather belt with a brushed metal buckle. A subtle detail that pulls a look together.",
      details: "Width: 2.5 cm. Brushed buckle.",
      materials: "100% cow leather.",
      care: "Avoid moisture. Store flat.",
      basePrice: 75, category: "accessories", collection: "modern-essentials", featured: false,
      images: [
        { url: img("photo-1624222247344-550fb60583dc"), alt: "Leather belt" },
        { url: img("photo-1584917865442-de89df76afd3"), alt: "Leather belt detail" },
      ],
      variants: [
        { sku: "AU-ACC-003-BLK-S", size: "S", color: "Black", colorHex: "#1a1a1a", price: 75, stock: 20 },
        { sku: "AU-ACC-003-BLK-M", size: "M", color: "Black", colorHex: "#1a1a1a", price: 75, stock: 18 },
        { sku: "AU-ACC-003-TAN-M", size: "M", color: "Tan", colorHex: "#b68a5b", price: 75, stock: 12 },
      ],
    },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        details: p.details,
        materials: p.materials,
        care: p.care,
        basePrice: p.basePrice,
        categoryId: cat[p.category].id,
        collectionId: p.collection ? col[p.collection].id : null,
        featured: p.featured ?? false,
        isNew: p.isNew ?? false,
        isActive: true,
        images: { create: p.images.map((im, i) => ({ url: im.url, alt: im.alt, position: i })) },
        variants: { create: p.variants.map((v) => ({ ...v, isActive: true })) },
      },
    });
  }

  await prisma.discountCode.createMany({
    data: [
      { code: "WELCOME10", description: "10% off your first order", type: DiscountType.PERCENT, value: 10, minSubtotal: 100, maxUses: 500, isActive: true },
      { code: "AUREL20", description: "$20 off orders over $200", type: DiscountType.FIXED, value: 20, minSubtotal: 200, maxUses: 200, isActive: true },
    ],
  });

  console.log(`Seeded ${products.length} products, ${categories.length} categories, ${collections.length} collections.`);
  console.log("Admin: admin@aurelstudio.com / Admin123!");
  console.log("Customer: claire@example.com / Customer123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
