import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiUpload, FiX, FiArrowLeft, FiAlertCircle } from "react-icons/fi";
import {
  createProduct,
  updateProduct,
  fetchProduct,
  clearSelectedProduct,
} from "../../redux/slices/productSlice";
import Spinner from "../../components/common/Spinner";

const CATEGORIES = [
  "Electronics", "Clothing", "Books", "Home & Kitchen",
  "Sports", "Beauty", "Toys", "Automotive", "Other",
];

const EMPTY_FORM = {
  title: "", description: "", price: "", discountPrice: "",
  category: "", stock: "", featured: false,
};

const AdminProductForm = () => {
  const { id }     = useParams();
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { selectedProduct, loading } = useSelector((s) => s.products);
  const isEdit     = Boolean(id);

  const [form,          setForm]          = useState(EMPTY_FORM);
  const [newImages,     setNewImages]     = useState([]); // File objects only
  const [newPreviews,   setNewPreviews]   = useState([]); // object URL previews for new files
  const [existingImgs,  setExistingImgs]  = useState([]); // {public_id, url} from server

  useEffect(() => {
    if (isEdit) dispatch(fetchProduct(id));
    else        dispatch(clearSelectedProduct());
  }, [id, isEdit, dispatch]);

  useEffect(() => {
    if (isEdit && selectedProduct) {
      setForm({
        title:         selectedProduct.title         ?? "",
        description:   selectedProduct.description   ?? "",
        price:         selectedProduct.price         ?? "",
        discountPrice: selectedProduct.discountPrice ?? "",
        category:      selectedProduct.category      ?? "",
        stock:         selectedProduct.stock         ?? "",
        featured:      selectedProduct.featured      ?? false,
      });
      setExistingImgs(selectedProduct.images ?? []);
      setNewImages([]);
      setNewPreviews([]);
    }
  }, [isEdit, selectedProduct]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5 - existingImgs.length - newImages.length);
    setNewImages((prev) => [...prev, ...files]);
    const urls = files.map((f) => URL.createObjectURL(f));
    setNewPreviews((prev) => [...prev, ...urls]);
  };

  const removeExistingImage = (idx) =>
    setExistingImgs((prev) => prev.filter((_, i) => i !== idx));

  const removeNewImage = (idx) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewImages((prev)  => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));

    // Tell server which existing images to keep
    existingImgs.forEach((img) => formData.append("existingImages[]", JSON.stringify(img)));
    // Attach new files
    newImages.forEach((img) => formData.append("images", img));

    let result;
    if (isEdit) result = await dispatch(updateProduct({ id, formData }));
    else        result = await dispatch(createProduct(formData));

    if (createProduct.fulfilled.match(result) || updateProduct.fulfilled.match(result)) {
      navigate("/admin/products");
    }
  };

  const totalImages = existingImgs.length + newImages.length;
  const canAddMore  = totalImages < 5;

  if (isEdit && loading && !selectedProduct) return <Spinner />;

  return (
    <div className="max-w-3xl pb-12">
      <button
        onClick={() => navigate("/admin/products")}
        className="inline-flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-400 mb-6 hover:underline"
      >
        <FiArrowLeft size={16} /> Back to Products
      </button>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {isEdit ? "Edit Product" : "Add New Product"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ── Basic Info ── */}
        <div className="card p-6 space-y-5">
          <h2 className="font-semibold text-gray-900 dark:text-white text-base">Product Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="Product name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="input-field"
              placeholder="Describe your product in detail..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Original Price (₹) *
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field"
                min="0"
                step="1"
                placeholder="e.g. 999"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Discount Price (₹)
              </label>
              <input
                type="number"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                className="input-field"
                min="0"
                step="1"
                placeholder="Leave blank if no discount"
              />
              {form.discountPrice && form.price && Number(form.discountPrice) >= Number(form.price) && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <FiAlertCircle size={11} /> Discount price must be less than original price
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Stock *</label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="input-field"
                min="0"
                placeholder="Available units"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="w-4 h-4 rounded text-primary-600 accent-primary-600"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
              Mark as Featured Product (shown on homepage)
            </span>
          </label>
        </div>

        {/* ── Images ── */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white text-base">Product Images</h2>
            <span className="text-xs text-muted">{totalImages}/5 images</span>
          </div>

          {/* Upload area */}
          {canAddMore && (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed
                              border-gray-300 dark:border-dark-600 rounded-xl cursor-pointer
                              hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10
                              transition-all duration-200 mb-4">
              <FiUpload size={24} className="text-gray-400 mb-2" />
              <span className="text-sm text-muted">Click to upload images</span>
              <span className="text-xs text-muted mt-0.5">PNG, JPG, WebP — max 5 total</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}

          {/* Existing images (from server) */}
          {existingImgs.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted mb-2">Current images:</p>
              <div className="flex gap-3 flex-wrap mb-4">
                {existingImgs.map((img, i) => (
                  <div key={img.public_id || i} className="relative group">
                    <img src={img.url} alt={`Existing ${i + 1}`}
                      className="w-20 h-20 object-cover rounded-xl border-2 border-gray-200 dark:border-dark-600" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(i)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs
                                 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                      aria-label="Remove image"
                    >
                      <FiX size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New image previews */}
          {newPreviews.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted mb-2">New images to upload:</p>
              <div className="flex gap-3 flex-wrap">
                {newPreviews.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} alt={`New ${i + 1}`}
                      className="w-20 h-20 object-cover rounded-xl border-2 border-primary-300 dark:border-primary-700" />
                    <button
                      type="button"
                      onClick={() => removeNewImage(i)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs
                                 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    >
                      <FiX size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {totalImages === 0 && (
            <p className="text-xs text-muted text-center py-2">No images yet. Upload at least one image.</p>
          )}
        </div>

        {/* ── Actions ── */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading || (form.discountPrice && form.price && Number(form.discountPrice) >= Number(form.price))}
            className="btn-primary flex-1 py-3"
          >
            {loading ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </button>
          <button type="button" onClick={() => navigate("/admin/products")} className="btn-secondary px-6">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;
