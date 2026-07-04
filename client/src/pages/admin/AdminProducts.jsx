import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from "react-icons/fi";
import { fetchProducts, deleteProduct } from "../../redux/slices/productSlice";
import Spinner from "../../components/common/Spinner";

const AdminProducts = () => {
  const dispatch = useDispatch();
  const { products, loading, total } = useSelector((s) => s.products);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchProducts({ keyword: search, page, limit: 20 }));
  }, [dispatch, search, page]);

  const handleDelete = (id, title) => {
    if (window.confirm(`Delete "${title}"? This cannot be undone.`)) {
      dispatch(deleteProduct(id));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
          <p className="text-sm text-muted">{total} total products</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary flex items-center gap-2">
          <FiPlus size={16} /> Add Product
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search products..."
          className="input-field pl-9"
        />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-dark-700 border-b border-gray-100 dark:border-dark-600">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Category</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Price</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Stock</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-dark-700">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images?.[0]?.url || "https://placehold.co/40x40?text=No+Img"}
                        alt={product.title}
                        className="w-10 h-10 rounded-lg object-cover bg-gray-100 dark:bg-dark-700 flex-shrink-0"
                      />
                      <div>
                        <span className="font-medium text-gray-900 dark:text-white line-clamp-1 max-w-[200px]">{product.title}</span>
                        {product.featured && (
                          <span className="text-[10px] bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400 px-1.5 py-0.5 rounded font-medium ml-1">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-muted hidden md:table-cell">{product.category}</td>
                  <td className="py-3 px-4">
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-white">₹{product.price.toLocaleString("en-IN")}</span>
                      {product.discountPrice > 0 && (
                        <span className="text-xs text-green-600 dark:text-green-400 block">
                          Sale: ₹{product.discountPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 hidden sm:table-cell">
                    <span className={`badge text-xs ${
                      product.stock === 0
                        ? "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                        : product.stock <= 5
                        ? "bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400"
                        : "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                    }`}>
                      {product.stock === 0 ? "Out of stock" : `${product.stock} units`}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/products/edit/${product._id}`}
                        className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        aria-label="Edit product"
                      >
                        <FiEdit2 size={15} />
                      </Link>
                      <button
                        onClick={() => handleDelete(product._id, product.title)}
                        className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        aria-label="Delete product"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {products.length === 0 && (
          <div className="text-center py-16 text-muted">No products found</div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
