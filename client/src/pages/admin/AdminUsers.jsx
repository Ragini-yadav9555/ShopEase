import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiTrash2, FiShield, FiUser } from "react-icons/fi";
import {
  fetchAdminUsers,
  updateUserRole,
  deleteUser,
} from "../../redux/slices/adminSlice";
import Spinner from "../../components/common/Spinner";

const AdminUsers = () => {
  const dispatch = useDispatch();
  const { users, loading, totalUsers } = useSelector((s) => s.admin);
  const { user: currentUser } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchAdminUsers());
  }, [dispatch]);

  const handleRoleToggle = (id, currentRole) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    if (window.confirm(`Change role to "${newRole}"?`)) {
      dispatch(updateUserRole({ id, role: newRole }));
    }
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete user "${name}"? This cannot be undone.`)) {
      dispatch(deleteUser(id));
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <p className="text-sm text-gray-500">{totalUsers} registered users</p>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-600">User</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden md:table-cell">Email</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Role</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden sm:table-cell">Joined</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-900">{user.name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-600 hidden md:table-cell">{user.email}</td>
                <td className="py-3 px-4">
                  <span className={`badge ${user.role === "admin" ? "bg-purple-50 text-purple-700" : "bg-gray-100 text-gray-700"}`}>
                    {user.role}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-500 text-xs hidden sm:table-cell">
                  {new Date(user.createdAt).toLocaleDateString("en-IN")}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-2">
                    {/* Don't allow modifying yourself */}
                    {user._id !== currentUser?._id && (
                      <>
                        <button
                          onClick={() => handleRoleToggle(user._id, user.role)}
                          title={`Make ${user.role === "admin" ? "user" : "admin"}`}
                          className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          aria-label="Toggle admin role"
                        >
                          {user.role === "admin" ? <FiUser size={15} /> : <FiShield size={15} />}
                        </button>
                        <button
                          onClick={() => handleDelete(user._id, user.name)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          aria-label="Delete user"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </>
                    )}
                    {user._id === currentUser?._id && (
                      <span className="text-xs text-gray-400 italic">You</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="text-center py-12 text-gray-500">No users found</div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
