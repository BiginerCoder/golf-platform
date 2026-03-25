import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userScores, setUserScores] = useState([]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.users || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch {
      toast.error('Could not load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, statusFilter]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchUsers(); };

  const handleViewUser = async (user) => {
    setSelectedUser(user);
    try {
      const { data } = await api.get(`/admin/scores/${user._id}`);
      setUserScores(data.entries || []);
    } catch {
      setUserScores([]);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Permanently delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      setUsers((prev) => prev.filter((u) => u._id !== id));
      if (selectedUser?._id === id) setSelectedUser(null);
    } catch {
      toast.error('Could not delete user');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Users</h1>
          <p className="text-gray-400 text-sm mt-1">{total} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <input className="input flex-1" placeholder="Search name or email..." value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="btn-secondary px-4">Search</button>
        </form>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input w-auto">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="cancelled">Cancelled</option>
          <option value="past_due">Past due</option>
        </select>
      </div>

      <div className="flex gap-6">
        {/* Users table */}
        <div className="flex-1 card overflow-hidden p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array(5).fill(0).map((_, i) => <div key={i} className="h-12 bg-dark-700 rounded-xl animate-pulse" />)}
            </div>
          ) : !users.length ? (
            <div className="p-8 text-center text-gray-400">No users found.</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-600">
                  <th className="text-left text-xs text-gray-500 font-medium px-6 py-4">User</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Status</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Plan</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-4">Joined</th>
                  <th className="px-4 py-4" />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className={`border-b border-dark-700 hover:bg-dark-700 transition-colors cursor-pointer ${selectedUser?._id === u._id ? 'bg-dark-700' : ''}`}
                    onClick={() => handleViewUser(u)}>
                    <td className="px-6 py-3">
                      <p className="text-sm font-medium text-white">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.subscription?.status === 'active' ? 'badge-active' : 'badge-inactive'}>
                        {u.subscription?.status || 'inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 capitalize">{u.subscription?.plan || '—'}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">{format(new Date(u.createdAt), 'dd MMM yy')}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteUser(u._id); }}
                        className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-900/20 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {pages > 1 && (
            <div className="flex justify-center gap-2 p-4 border-t border-dark-600">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs ${page === p ? 'bg-brand-600 text-white' : 'bg-dark-700 text-gray-400 border border-dark-600'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User detail panel */}
        {selectedUser && (
          <div className="w-72 shrink-0 card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-white text-sm">User detail</h3>
              <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-white text-xs">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div><p className="text-gray-500 text-xs">Name</p><p className="text-white">{selectedUser.name}</p></div>
              <div><p className="text-gray-500 text-xs">Email</p><p className="text-white text-xs break-all">{selectedUser.email}</p></div>
              <div><p className="text-gray-500 text-xs">Subscription</p>
                <span className={selectedUser.subscription?.status === 'active' ? 'badge-active' : 'badge-inactive'}>
                  {selectedUser.subscription?.status || 'inactive'}
                </span>
              </div>
              {selectedUser.charity?.selected && (
                <div><p className="text-gray-500 text-xs">Charity</p>
                  <p className="text-white">{selectedUser.charity.selected.name || 'Selected'}</p>
                </div>
              )}
              <div><p className="text-gray-500 text-xs mb-2">Scores ({userScores.length}/5)</p>
                {userScores.length ? (
                  <div className="space-y-1">
                    {userScores.map((s) => (
                      <div key={s._id} className="flex justify-between text-xs bg-dark-700 rounded px-2 py-1">
                        <span className="text-white font-bold">{s.value}</span>
                        <span className="text-gray-400">{format(new Date(s.date), 'dd MMM yy')}</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-gray-500 text-xs">No scores</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
