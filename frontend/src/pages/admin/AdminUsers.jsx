import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import useApi from '../../hooks/useApi';
import api from '../../utils/api';

const AdminUsers = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const { data, loading, error } = useApi('/admin/users', [refreshKey]);
  const users = data?.users || [];

  const handleToggleStatus = async (user) => {
    setActionLoading(true);
    setMessage('');
    try {
      await api.post(`/admin/users/${user.id}/${user.status === 'active' ? 'disable' : 'enable'}`);
      setMessage(`User ${user.status === 'active' ? 'disabled' : 'enabled'} successfully.`);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to update user status');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-900">User Management</h2>
          <p className="mt-2 text-slate-500">View and moderate registered students and admins.</p>
        </div>

        {message && <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 shadow-soft">{message}</div>}
        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading users…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        {!loading && !error && (
          <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm text-slate-600">
              <thead>
                <tr>
                  <th className="pb-3 font-semibold">User ID</th>
                  <th className="pb-3 font-semibold">Name</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">Role</th>
                  <th className="pb-3 font-semibold">Reservations</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-500">No users found.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="border-t border-slate-200">
                      <td className="py-4 font-medium text-slate-900">{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>{user.active_reservations}</td>
                     
                      <td>{user.status}</td>
                      <td className="py-4">
  {user.id === JSON.parse(localStorage.getItem('smart_library_user'))?.id ? (
    <span className="rounded-3xl bg-green-100 px-4 py-2 text-green-700 font-medium">
      Current Admin
    </span>
  ) : (
    <button
      onClick={() => handleToggleStatus(user)}
      disabled={actionLoading}
      className="rounded-3xl bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-70"
    >
      {user.status === 'active' ? 'Disable' : 'Enable'}
    </button>
  )}
</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default AdminUsers;
