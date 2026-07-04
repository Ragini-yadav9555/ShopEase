const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");
const ErrorResponse = require("../utils/errorResponse");
const { cloudinary } = require("../config/cloudinary");

/**
 * SYNONYM MAP — common user search terms mapped to what actually appears
 * in product titles, descriptions, or category names.
 *
 * Each entry expands into an additional $or branch, so searching "mobile"
 * also matches "smartphone", "iPhone", "Samsung Galaxy", etc.
 */
const SYNONYMS = {
  // Clothing synonyms
  clothes:    ["clothing", "cloth", "dress", "shirt", "jeans", "trouser", "jacket", "fashion"],
  clothing:   ["clothing", "cloth", "dress", "shirt", "jeans", "trouser", "jacket", "fashion"],
  cloth:      ["clothing", "cloth"],
  fashion:    ["clothing", "fashion", "dress", "shirt"],
  dress:      ["dress", "clothing"],
  jeans:      ["jeans", "denim"],
  shirt:      ["shirt", "t-shirt", "tshirt"],
  jacket:     ["jacket", "coat", "down"],
  // Electronics synonyms
  mobile:     ["smartphone", "iphone", "samsung galaxy", "phone", "android"],
  phone:      ["smartphone", "iphone", "samsung", "mobile", "galaxy"],
  smartphone: ["smartphone", "iphone", "samsung", "mobile", "galaxy"],
  laptop:     ["laptop", "macbook", "notebook", "computer", "chromebook"],
  tab:        ["tablet", "ipad", "tab s9", "samsung tab"],
  tablet:     ["tablet", "ipad", "samsung tab", "galaxy tab"],
  earphone:   ["headphone", "earbuds", "earphone", "wireless audio", "rockerz"],
  earphones:  ["headphone", "earbuds", "earphone", "wireless audio", "rockerz"],
  headphone:  ["headphone", "earbuds", "wh-1000", "noise cancel"],
  headphones: ["headphone", "earbuds", "wh-1000", "noise cancel"],
  // Books synonyms
  book:       ["book", "novel", "bestseller", "habit", "psychology", "wealth"],
  novel:      ["book", "novel"],
  // Sports synonyms
  shoe:       ["shoe", "sneaker", "running", "footwear", "pegasus"],
  shoes:      ["shoe", "sneaker", "running", "footwear", "pegasus"],
  sneaker:    ["shoe", "sneaker", "running", "footwear"],
  sneakers:   ["shoe", "sneaker", "running", "footwear"],
  gym:        ["gym", "dumbbell", "fitness", "weight", "yoga", "sports"],
  fitness:    ["fitness", "yoga", "dumbbell", "sports", "running"],
  // Beauty synonyms
  skincare:   ["skincare", "serum", "hyaluronic", "cream", "cleanser", "scrub"],
  makeup:     ["makeup", "foundation", "lipstick", "mousse", "mascara", "maybelline", "lakme"],
  lipstick:   ["lipstick", "lip", "mousse", "cheek color"],
  // Toys synonyms
  toy:        ["toy", "lego", "block", "monopoly", "game", "puzzle", "rubik"],
  game:       ["game", "monopoly", "board game", "toy"],
  lego:       ["lego", "block", "technic"],
  // Home synonyms
  kitchen:    ["kitchen", "home", "cooker", "mixer", "vacuum", "shelf"],
  home:       ["home", "kitchen", "furniture", "shelf", "board"],
  cooker:     ["cooker", "instant pot", "pressure"],
  vacuum:     ["vacuum", "dyson", "cleaner"],
  // Automotive synonyms
  car:        ["car", "automotive", "tyre", "wax", "headlight", "gps", "navigator"],
  tyre:       ["tyre", "tire", "michelin"],
  tire:       ["tyre", "tire", "michelin"],
};

/**
 * Build a case-insensitive search query that matches across
 * title, description, and category using $regex.
 * Also expands synonyms so "mobile" matches "smartphone", etc.
 */
function buildSearchQuery({ keyword, category, minPrice, maxPrice }) {
  const query = {};

  if (keyword && keyword.trim()) {
    const raw     = keyword.trim();
    const lower   = raw.toLowerCase();
    // Escape special regex chars (but preserve apostrophes — they appear in product names)
    const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // Collect all terms to search: the original + any synonyms
    const terms = new Set([raw]);
    const synList = SYNONYMS[lower];
    if (synList) synList.forEach((s) => terms.add(s));

    // Build $or branches: every term is tried against title, description, and category
    const orClauses = [];
    for (const term of terms) {
      const re = { $regex: escapeRegex(term), $options: "i" };
      orClauses.push({ title:       re });
      orClauses.push({ description: re });
      orClauses.push({ category:    re });
    }
    query.$or = orClauses;
  }

  // Category filter — exact match (enum value), applied AFTER $or
  // When both keyword and category are provided, MongoDB AND-s them automatically
  if (category && category.trim()) {
    query.category = category.trim();
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  return query;
}

/**
 * @desc    Get all products with search, filter, sort & pagination
 * @route   GET /api/products
 * @access  Public
 * @query   keyword, category, minPrice, maxPrice, sort, page, limit
 */
const getProducts = asyncHandler(async (req, res) => {
  const {
    keyword  = "",
    category = "",
    minPrice = "",
    maxPrice = "",
    page     = 1,
    limit    = 12,
    sort     = "-createdAt",
  } = req.query;

  const query   = buildSearchQuery({ keyword, category, minPrice, maxPrice });
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum= Math.min(50, Math.max(1, parseInt(limit, 10)));
  const skip    = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query).sort(sort).skip(skip).limit(limitNum),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: products.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    products,
  });
});

/**
 * @desc    Get featured products for the homepage (sorted by rating, max 12)
 * @route   GET /api/products/featured
 * @access  Public
 */
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit    = Math.min(parseInt(req.query.limit) || 8, 12);
  const products = await Product.find({ featured: true })
    .sort({ rating: -1, numReviews: -1 })
    .limit(limit);
  res.json({ success: true, products });
});

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate(
    "reviews.user",
    "name avatar"
  );
  if (!product) {
    return next(new ErrorResponse("Product not found", 404));
  }
  res.json({ success: true, product });
});

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = asyncHandler(async (req, res) => {
  const { title, description, price, discountPrice, category, stock, featured } = req.body;

  const images = req.files
    ? req.files.map((f) => ({ public_id: f.filename, url: f.path }))
    : [];

  const product = await Product.create({
    title,
    description,
    price:         Number(price),
    discountPrice: discountPrice ? Number(discountPrice) : 0,
    category,
    stock:         Number(stock),
    featured:      featured === "true" || featured === true,
    images,
    createdBy:     req.user._id,
  });

  res.status(201).json({ success: true, product });
});

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = asyncHandler(async (req, res, next) => {
  let product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ErrorResponse("Product not found", 404));
  }

  // Parse existingImages sent by the form (images to KEEP)
  if (req.body.existingImages) {
    try {
      const keep = Array.isArray(req.body.existingImages)
        ? req.body.existingImages.map((i) => JSON.parse(i))
        : [JSON.parse(req.body.existingImages)];

      // Delete removed images from Cloudinary
      const keepIds = new Set(keep.map((i) => i.public_id));
      for (const img of product.images) {
        if (!keepIds.has(img.public_id)) {
          await cloudinary.uploader.destroy(img.public_id).catch(() => {});
        }
      }
      req.body.images = keep;
    } catch (_) {
      req.body.images = product.images;
    }
  }

  // Append newly uploaded images
  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((f) => ({
      public_id: f.filename,
      url:       f.path,
    }));
    req.body.images = [...(req.body.images || product.images), ...newImages];
  }

  // Coerce numeric fields
  if (req.body.price)         req.body.price         = Number(req.body.price);
  if (req.body.discountPrice) req.body.discountPrice = Number(req.body.discountPrice);
  if (req.body.stock)         req.body.stock         = Number(req.body.stock);
  if (req.body.featured !== undefined)
    req.body.featured = req.body.featured === "true" || req.body.featured === true;

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new:            true,
    runValidators:  true,
  });

  res.json({ success: true, product });
});

/**
 * @desc    Delete a product (also removes images from Cloudinary)
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ErrorResponse("Product not found", 404));
  }

  for (const img of product.images) {
    await cloudinary.uploader.destroy(img.public_id).catch(() => {});
  }

  await product.deleteOne();
  res.json({ success: true, message: "Product deleted" });
});

/**
 * @desc    Create or update a product review
 * @route   POST /api/products/:id/reviews
 * @access  Private
 */
const createReview = asyncHandler(async (req, res, next) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorResponse("Product not found", 404));
  }

  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    alreadyReviewed.rating  = Number(rating);
    alreadyReviewed.comment = comment;
  } else {
    product.reviews.push({
      user:    req.user._id,
      name:    req.user.name,
      rating:  Number(rating),
      comment,
    });
  }

  product.numReviews = product.reviews.length;
  product.rating     =
    product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.numReviews;

  await product.save();
  res.status(201).json({ success: true, message: "Review submitted" });
});

/**
 * @desc    Delete a product image from Cloudinary
 * @route   DELETE /api/products/:id/image/:public_id
 * @access  Private/Admin
 */
const deleteProductImage = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new ErrorResponse("Product not found", 404));

  const publicId = decodeURIComponent(req.params.public_id);
  await cloudinary.uploader.destroy(publicId).catch(() => {});

  product.images = product.images.filter((img) => img.public_id !== publicId);
  await product.save();

  res.json({ success: true, message: "Image deleted", product });
});

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
  deleteProductImage,
};
