import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import api from '../../utils/api';
import useApi from '../../hooks/useApi';

const StudentBooks = () => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [refreshKey, setRefreshKey] = useState(0);
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const { data, loading, error } = useApi('/books', [refreshKey]);
  const books = data?.books || [];

  const filtered = books.filter((book) => {
    const matchesQuery =
      book.title.toLowerCase().includes(query.toLowerCase()) ||
      book.author.toLowerCase().includes(query.toLowerCase()) ||
      book.category.toLowerCase().includes(query.toLowerCase());
    const matchesFilter =
      filter === 'All' ||
      book.category === filter ||
      (filter === 'Available' && book.available_copies > 0);
    return matchesQuery && matchesFilter;
  });

  const handleReserve = async (book) => {
    setActionLoading(true);
    setMessage('');
    try {
      const response = await api.post(`/books/${book.id}/reserve`);
      setMessage(response.data.message);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to reserve book');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Book Catalog</h2>
              <p className="mt-2 text-slate-500">Browse books and reserve your next read.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto]">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title or author"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
              />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-primary"
              >
                <option>All</option>
                <option>Technology</option>
                <option>Fiction</option>
                <option>History</option>
                <option>Available</option>
              </select>
            </div>
          </div>
        </div>

        {message && <div className="rounded-3xl bg-slate-50 p-4 text-slate-800 shadow-soft">{message}</div>}

        {loading ? (
          <div className="rounded-3xl bg-white p-6 shadow-soft text-slate-600">Loading books…</div>
        ) : error ? (
          <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {filtered.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 text-center shadow-soft lg:col-span-3">
                <p className="text-slate-600">No books match your search or filter. Try another term.</p>
              </div>
            ) : (
              filtered.map((book) => (
                <div key={book.id} className="rounded-3xl bg-white p-6 shadow-soft hover:-translate-y-1 transition">
                  <div className="h-40 rounded-3xl bg-slate-100" />
                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{book.category}</span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${book.status === 'available' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {book.status === 'available' ? 'Available' : book.status === 'issued' ? 'Issued' : 'Reserved'}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-semibold text-slate-900">{book.title}</h3>
                    <p className="mt-2 text-sm text-slate-500">{book.author}</p>
                    <div className="mt-4 text-sm text-slate-600">
                      <p>Total copies: {book.total_copies}</p>
                      <p>Available: {book.available_copies}</p>
                    </div>
                    <button
                      className="mt-6 w-full rounded-3xl bg-primary px-4 py-3 text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
                      disabled={actionLoading}
                      onClick={() => handleReserve(book)}
                    >
                      {book.available_copies > 0 ? 'Reserve Book' : 'Join Waitlist'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default StudentBooks;
