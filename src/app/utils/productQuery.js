const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 25;

/**
 * Build a query-string for GET /api/products from a params object.
 * Omits empty/undefined values.
 */
export function buildProductQueryParams(params = {}) {
  const searchParams = new URLSearchParams();

  const page = Number(params.page) || DEFAULT_PAGE;
  const limit = Number(params.limit) || DEFAULT_LIMIT;

  searchParams.set("page", String(page));
  searchParams.set("limit", String(limit));

  if (params.category) searchParams.set("category", String(params.category));
  if (params.search) searchParams.set("search", String(params.search));
  if (params.sort) searchParams.set("sort", String(params.sort));

  if (params.inStock === true || params.inStock === "true") {
    searchParams.set("inStock", "true");
  } else if (params.inStock === false || params.inStock === "false") {
    searchParams.set("inStock", "false");
  }

  if (params.discounted === true || params.discounted === "true") {
    searchParams.set("discounted", "true");
  }

  return searchParams.toString();
}

export function emptyProductMeta(limit = DEFAULT_LIMIT) {
  return {
    page: 1,
    limit,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  };
}

export { DEFAULT_PAGE, DEFAULT_LIMIT };
