import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import useApi from '../../hooks/useApi';
import api from '../../utils/api';

const AdminSeats = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [message, setMessage] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);
  const [showAddSeat, setShowAddSeat] = useState(false);
  const [newSeat, setNewSeat] = useState('');
  const { data, loading, error } = useApi('/seats', [refreshKey]);
  const seats = data?.seats || [];

  const handleAddSeat = async () => {
    if (!newSeat) {
      setMessage('Seat number is required');
      return;
    }
    setLoadingAction(true);
    setMessage('');
    try {
      await api.post('/admin/seats', { seatNumber: newSeat });
      setMessage('Seat added successfully.');
      setNewSeat('');
      setShowAddSeat(false);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to add seat');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleSeatAction = async (seatId, action) => {
    setLoadingAction(true);
    setMessage('');
    try {
      if (action === 'release') {
        await api.post(`/admin/seats/${seatId}/release`);
        setMessage('Seat released successfully.');
      } else if (action === 'disable') {
        await api.post(`/admin/seats/${seatId}/disable`);
        setMessage('Seat disabled.');
      } else if (action === 'enable') {
        await api.post(`/admin/seats/${seatId}/enable`);
        setMessage('Seat enabled.');
      }
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to update seat status');
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Manage Seats</h2>
            <p className="mt-2 text-slate-500">Review seat availability and release assignments.</p>
          </div>
          <button onClick={() => setShowAddSeat((prev) => !prev)} className="rounded-3xl bg-primary px-6 py-3 text-white">
            {showAddSeat ? 'Close Form' : 'Add Seat'}
          </button>
        </div>

        {showAddSeat && (
          <div className="rounded-3xl bg-slate-50 p-6 shadow-soft">
            <h3 className="text-lg font-semibold text-slate-900">Add New Seat</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <label className="block sm:col-span-2">
                <span className="text-sm text-slate-600">Seat Number</span>
                <input
                  value={newSeat}
                  onChange={(e) => setNewSeat(e.target.value)}
                  placeholder="A6"
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary"
                />
              </label>
              <div className="flex items-end">
                <button
                  onClick={handleAddSeat}
                  disabled={loadingAction}
                  className="rounded-3xl bg-primary px-6 py-3 text-white disabled:opacity-70"
                >
                  {loadingAction ? 'Adding…' : 'Add Seat'}
                </button>
              </div>
            </div>
          </div>
        )}

        {message && <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 shadow-soft">{message}</div>}
        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading seats…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        {!loading && !error && (
          <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm text-slate-600">
              <thead>
                <tr>
                  <th className="pb-3 font-semibold">Seat Number</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Reserved By</th>
                  <th className="pb-3 font-semibold">Start Time</th>
                  <th className="pb-3 font-semibold">End Time</th>
                  <th className="pb-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {seats.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-500">No seats found.</td>
                  </tr>
                ) : (
                  seats.map((seat) => (
                    <tr key={seat.id} className="border-t border-slate-200">
                      <td className="py-4 font-medium text-slate-900">{seat.seat_number}</td>
                      <td>{seat.status}</td>
                      <td>{seat.reserved_by || '-'}</td>
                      <td>{seat.start_time || '-'}</td>
                      <td>{seat.end_time || '-'}</td>
                      <td className="py-4 space-x-2">
                        {seat.status !== 'available' && (
                          <button
                            onClick={() => handleSeatAction(seat.id, 'release')}
                            disabled={loadingAction}
                            className="rounded-3xl bg-danger px-4 py-2 text-white hover:bg-red-600 disabled:opacity-70"
                          >
                            Release
                          </button>
                        )}
                        {seat.status === 'disabled' ? (
                          <button
                            onClick={() => handleSeatAction(seat.id, 'enable')}
                            disabled={loadingAction}
                            className="rounded-3xl bg-primary px-4 py-2 text-white hover:bg-primary/90 disabled:opacity-70"
                          >
                            Enable
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSeatAction(seat.id, 'disable')}
                            disabled={loadingAction}
                            className="rounded-3xl bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-70"
                          >
                            Disable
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

export default AdminSeats;
