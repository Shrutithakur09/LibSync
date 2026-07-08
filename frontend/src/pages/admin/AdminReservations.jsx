import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import useApi from '../../hooks/useApi';

const AdminReservations = () => {
  const [filter, setFilter] = useState('all');
  const { data, loading, error } = useApi('/admin/reservations');
  const seatReservations = data?.seatReservations || [];
  const bookReservations = data?.bookReservations || [];

  const filterStatus = (reservation) => {
    if (filter === 'all') return true;
    return reservation.status.toLowerCase() === filter;
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Reservations</h2>
              <p className="mt-2 text-slate-500">Filter and manage student seat and book reservations.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {['all', 'active', 'completed', 'cancelled'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={`rounded-3xl px-4 py-3 text-slate-700 ${filter === status ? 'bg-primary text-white' : 'bg-slate-100 hover:bg-slate-200'}`}
                >
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading reservations…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        {!loading && !error && (
          <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm text-slate-600">
              <thead>
                <tr>
                  <th className="pb-3 font-semibold">User</th>
                  <th className="pb-3 font-semibold">Type</th>
                  <th className="pb-3 font-semibold">Item</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {seatReservations.filter(filterStatus).map((reservation) => (
                  <tr key={`seat-${reservation.id}`} className="border-t border-slate-200">
                    <td className="py-4 font-medium text-slate-900">{reservation.user}</td>
                    <td>{reservation.type}</td>
                    <td>{reservation.item}</td>
                    <td>{reservation.date}</td>
                    <td>{reservation.status}</td>
                  </tr>
                ))}
                {bookReservations.filter(filterStatus).map((reservation) => (
                  <tr key={`book-${reservation.id}`} className="border-t border-slate-200">
                    <td className="py-4 font-medium text-slate-900">{reservation.user}</td>
                    <td>{reservation.type}</td>
                    <td>{reservation.item}</td>
                    <td>{reservation.date}</td>
                    <td>{reservation.status}</td>
                  </tr>
                ))}
                {seatReservations.filter(filterStatus).length === 0 && bookReservations.filter(filterStatus).length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">No reservations match this filter.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default AdminReservations;
