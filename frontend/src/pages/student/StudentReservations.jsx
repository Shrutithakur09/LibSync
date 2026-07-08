import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import api from '../../utils/api';
import useApi from '../../hooks/useApi';

const StudentReservations = () => {
  const [activeTab, setActiveTab] = useState('seat');
  const [refreshKey, setRefreshKey] = useState(0);
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const { data, loading, error } = useApi('/student/reservations', [refreshKey]);
  const seatReservations = data?.seatReservations || [];
  const bookReservations = data?.bookReservations || [];

  const handleCancel = async (reservation) => {
    setActionLoading(true);
    setMessage('');
    try {
      const response = await api.post(`/seats/${reservation.seatId}/cancel`);
      setMessage(response.data.message);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to cancel reservation');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReturn = async (reservation) => {
    setActionLoading(true);
    setMessage('');
    try {
      const response = await api.post(`/books/${reservation.bookId}/return`);
      setMessage(response.data.message);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to return book');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-900">My Reservations</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('seat')}
              className={`rounded-3xl px-5 py-3 text-sm transition ${activeTab === 'seat' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              Seat Reservations
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('book')}
              className={`rounded-3xl px-5 py-3 text-sm transition ${activeTab === 'book' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              Book Reservations
            </button>
          </div>
        </div>

        {message && <div className="rounded-3xl bg-slate-50 p-4 text-slate-700">{message}</div>}
        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading reservations…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        {activeTab === 'seat' ? (
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h3 className="text-lg font-semibold text-slate-900">Seat Reservations</h3>
            <div className="mt-6 space-y-4">
              {seatReservations.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 p-4 text-slate-600">No seat reservations found.</div>
              ) : (
                seatReservations.map((reservation) => (
                  <div key={reservation.id} className="flex flex-col gap-3 rounded-3xl border border-slate-200 p-4 sm:flex-row sm:justify-between sm:items-center">
                    <div>
                      <p className="text-sm text-slate-500">Seat Number</p>
                      <p className="font-semibold text-slate-900">{reservation.seatNumber}</p>
                      <p className="text-sm text-slate-500">{reservation.date} • {reservation.startTime}–{reservation.endTime}</p>
                    </div>
                    <div className="space-y-2 text-right">
                      <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{reservation.status}</p>
                      {reservation.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleCancel(reservation)}
                          disabled={actionLoading}
                          className="rounded-3xl bg-danger px-5 py-2 text-white hover:bg-red-600 disabled:opacity-70"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h3 className="text-lg font-semibold text-slate-900">Book Reservations</h3>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm text-slate-600">
                <thead>
                  <tr>
                    <th className="pb-3 font-semibold">Book Title</th>
                    <th className="pb-3 font-semibold">Issue Date</th>
                    <th className="pb-3 font-semibold">Due Date</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookReservations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">No book reservations found.</td>
                    </tr>
                  ) : (
                    bookReservations.map((book) => (
                      <tr key={book.id} className="border-t border-slate-200">
                        <td className="py-4 font-medium text-slate-900">{book.bookTitle}</td>
                        <td>{book.issueDate}</td>
                        <td>{book.dueDate}</td>
                        <td>
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">{book.status}</span>
                        </td>
                        <td className="py-4">
                          {book.status === 'issued' ? (
                            <button
                              type="button"
                              onClick={() => handleReturn(book)}
                              disabled={actionLoading}
                              className="rounded-3xl bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-70"
                            >
                              Return Book
                            </button>
                          ) : (
                            <span className="text-slate-500">No action</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default StudentReservations;
