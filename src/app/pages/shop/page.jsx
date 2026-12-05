import ShopClient from "./ShopClient";
import { buildProductQueryParams, emptyProductMeta, DEFAULT_LIMIT } from "@/app/utils/productQuery";

export const metadata = {
  title: "Shop | Khaled El Gamal",
  description: "Shop unique handmade Egyptian products from Khaled El Gamal. Discover our latest collection.",
  keywords: "Shop, Khaled El Gamal, Handmade, Egyptian Art, Buy, Products",
  openGraph: {
    title: "Shop | Khaled El Gamal",
    description: "Shop unique handmade Egyptian products from Khaled El Gamal. Discover our latest collection.",
    url: "http://localhost:3000/pages/shop",
    siteName: "Khaled El Gamal",
    images: [
      {
        url: "http://localhost:3000/khaledbg.webp",
        width: 1200,
        height: 630,
        alt: "Shop Khaled El Gamal",
      },
    ],
    locale: "en_US",
    type: "article",
  },
};

function mapShopSort(price) {
  if (price === "Low to High") return "price_asc";
  if (price === "High to Low") return "price_desc";
  return "newest";
}

function parseShopSearchParams(searchParams = {}) {
  const category = typeof searchParams.category === "string" ? searchParams.category : "";
  const price = typeof searchParams.price === "string" ? searchParams.price : "";
  const inStock = searchParams.inStock === "true" || searchParams.inStock === "1";
  const page = Math.max(1, Number(searchParams.page) || 1);

  const apiParams = {
    page,
    limit: DEFAULT_LIMIT,
    sort: mapShopSort(price),
  };

  if (category && category !== "All Products") {
    apiParams.category = category;
  }
  if (inStock) {
    apiParams.inStock = true;
  }
  if (price === "Discount") {
    apiParams.discounted = true;
  }

  return {
    filters: {
      category: category || "All Products",
      price,
      inStock,
      page,
    },
    apiParams,
  };
}

const Shop = async ({ searchParams }) => {
  const resolvedSearchParams = await searchParams;
  const { filters, apiParams } = parseShopSearchParams(resolvedSearchParams || {});

  let products = [];
  let meta = emptyProductMeta(DEFAULT_LIMIT);
  let error = null;

  try {
    const qs = buildProductQueryParams(apiParams);
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/products?${qs}`,
      { cache: "no-store" }
    );
    if (!res.ok) throw new Error("Failed to fetch");
    const payload = await res.json();
    products = Array.isArray(payload?.data) ? payload.data : [];
    meta = payload?.meta || emptyProductMeta(DEFAULT_LIMIT);
  } catch {
    error = true;
  }

  return (
    <ShopClient
      initialProducts={products}
      initialMeta={meta}
      initialFilters={filters}
      initialError={error}
    />
  );
};

export default Shop;
