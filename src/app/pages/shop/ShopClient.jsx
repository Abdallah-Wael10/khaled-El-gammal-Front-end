"use client";

import React, { useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Nav1 from "@/app/components/Nav1/page";
import Image from "next/image";
import key from "./images/key.svg";
import Link from "next/link";
import Footer from "@/app/components/footer/page";
import Card from "@/app/components/Card/page";
import Cart from "@/app/components/Cart/page";
import Pagination from "@/app/components/Pagination/page";
import { motion } from "motion/react";
import { fadeUp, scaleTap, staggerContainer, staggerItem } from "@/app/lib/motion";
import { useGetCategoriesQuery } from "@/app/features/Api/CategoryApi";
import { emptyProductMeta, DEFAULT_LIMIT } from "@/app/utils/productQuery";
import { getProductImageCandidates } from "@/app/utils/productImages";

function buildShopQuery({ category, price, inStock, page }) {
  const params = new URLSearchParams();
  if (category && category !== "All Products") params.set("category", category);
  if (price) params.set("price", price);
  if (inStock) params.set("inStock", "true");
  if (page && page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

const ShopClient = ({
  initialProducts = [],
  initialMeta,
  initialFilters,
  initialError,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const products = initialProducts;
  const meta = initialMeta || emptyProductMeta(DEFAULT_LIMIT);

  const selectedCategory = initialFilters?.category || "All Products";
  const selectedPrice = initialFilters?.price || "";
  const inStockOnly = Boolean(initialFilters?.inStock);

  const { data: apiCategories = [], isLoading: categoriesLoading } = useGetCategoriesQuery();

  const categories = useMemo(() => {
    const names = apiCategories.map((category) => category.name).filter(Boolean);
    return ["All Products", ...names];
  }, [apiCategories]);

  const pushFilters = (next) => {
    const query = buildShopQuery({
      category: next.category ?? selectedCategory,
      price: next.price ?? selectedPrice,
      inStock: next.inStock ?? inStockOnly,
      page: next.page ?? 1,
    });
    router.push(`${pathname}${query}`);
  };

  return (
    <div className="min-h-screen bg-[#fffaf0] text-[#211900]">
      <Nav1 />
      <Cart />

      <section className="premium-section px-5 py-10 sm:py-14">
        <motion.div
          className="premium-surface mx-auto grid max-w-5xl items-center gap-6 rounded-[28px] p-5 sm:p-7 md:grid-cols-[1fr_1.1fr_auto]"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
        >
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#9b8b64]">Bulk orders</span>
            <h1 className="mt-3 text-2xl font-black leading-tight text-[#211900] sm:text-3xl">
              Buy More, Save More Special Rates for Bulk Orders
            </h1>
          </div>
          <div className="flex justify-center">
            <Image src={key} alt="Gold key illustration" className="max-h-[160px] w-auto" priority />
          </div>
          <motion.div {...scaleTap}>
            <Link href="/pages/Business" className="premium-button inline-flex min-h-12 items-center justify-center px-7 text-sm">
              Business
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          className="premium-surface mx-auto mt-6 grid max-w-4xl gap-4 rounded-[24px] p-5 md:grid-cols-3"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.08 }}
        >
          <label className="grid gap-2 text-sm font-bold text-[#6f5702]">
            Category
            <select
              className="premium-input w-full px-4 py-3 font-semibold"
              value={selectedCategory}
              onChange={(e) =>
                pushFilters({ category: e.target.value, page: 1 })
              }
              disabled={categoriesLoading}
            >
              {categoriesLoading ? (
                <option value="All Products">Loading categories...</option>
              ) : (
                categories.map((category) => (
                  <option className="bg-white text-black" key={category} value={category}>
                    {category}
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="flex min-h-[76px] items-end gap-3 rounded-2xl border border-[#ead9a5] bg-[#fffdf8] px-4 py-3 text-sm font-bold text-[#6f5702]">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[#b88710]"
              name="availability"
              checked={inStockOnly}
              onChange={(e) =>
                pushFilters({ inStock: e.target.checked, page: 1 })
              }
            />
            In Stock Only
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#6f5702]">
            Price
            <select
              className="premium-input w-full px-4 py-3 font-semibold"
              value={selectedPrice}
              onChange={(e) =>
                pushFilters({ price: e.target.value, page: 1 })
              }
            >
              <option value="">Price</option>
              <option value="Low to High">Low to High</option>
              <option value="High to Low">High to Low</option>
              <option value="Discount">Discount</option>
            </select>
          </label>
        </motion.div>
      </section>

      <section className="bg-white px-5 py-12">
        <motion.div
          className="mx-auto grid max-w-7xl grid-cols-1 justify-items-center gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {initialError ? (
            <motion.div className="col-span-full rounded-2xl bg-red-50 px-6 py-5 text-center text-lg font-bold text-red-600" variants={staggerItem}>
              Error loading products.
            </motion.div>
          ) : products.length === 0 ? (
            <motion.div className="col-span-full rounded-2xl border border-[#ead9a5] bg-[#fffaf0] px-6 py-8 text-center" variants={staggerItem}>
              <h2 className="text-lg font-black text-[#211900]">No products found</h2>
              <p className="mt-2 text-sm font-medium text-[#70664f]">Try changing the filters or viewing all products.</p>
            </motion.div>
          ) : (
            products.map((product) => (
              <motion.div key={product._id} variants={staggerItem} className="w-full max-w-xs">
                <Card
                  id={product._id}
                  imageCandidates={getProductImageCandidates(product)}
                  title={product.title}
                  price={product.price}
                  description={product.description}
                  discountPrice={product.discountPrice}
                  sizes={product.sizes}
                  inStock={product.inStock}
                  stock={product.stock}
                />
              </motion.div>
            ))
          )}
        </motion.div>

        {!initialError && meta.total > 0 && (
          <div className="mx-auto mt-10 max-w-7xl">
            <Pagination
              tone="shop"
              page={meta.page}
              limit={meta.limit}
              total={meta.total}
              totalPages={meta.totalPages}
              hasNext={meta.hasNext}
              hasPrev={meta.hasPrev}
              onPageChange={(nextPage) => pushFilters({ page: nextPage })}
            />
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
};

export default ShopClient;
