import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import api from '../../utils/api';
import useApi from '../../hooks/useApi';

const statusStyles = {
  available: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400',
  reserved: 'border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-400',
  occupied: 'border-red-200 bg-red-50 text-red-700 hover:border-red-400',
  disabled: 'border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed',
};

const StudentSeats = () => {
  const [selectedSeatId, setSelectedSeatId] = useState(null);
  const [booking, setBooking] = useState({ date: '', startTime: '', endTime: '' });
  const [refreshKey, setRefreshKey] = useState(0);
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const { data, loading, error } = useApi('/seats', [refreshKey]);
  const seats = data?.seats || [];
  const selectedSeat = seats.find((seat) => seat.id === selectedSeatId);

  const handleBook = async () => {
    if (!selectedSeatId) {
      setMessage('Please select a seat.');
      return;
    }
    if (!booking.date || !booking.startTime || !booking.endTime) {
      setMessage('Please select a date and time range.');
      return;
    }

    setActionLoading(true);
    setMessage('');
    try {
      const response = await api.post(`/seats/${selectedSeatId}/book`, booking);
      setMessage(response.data.message || 'Seat booked successfully');
      setSelectedSeatId(null);
      setBooking({ date: '', startTime: '', endTime: '' });
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Booking failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Seat Reservation</h2>
              <p className="mt-2 text-slate-500">Choose a seat for your study session.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-700">Green: Available</div>
              <div className="rounded-3xl bg-amber-100 px-4 py-3 text-sm text-amber-700">Yellow: Reserved</div>
              <div className="rounded-3xl bg-red-100 px-4 py-3 text-sm text-red-700">Red: Occupied</div>
              <div className="rounded-3xl bg-slate-100 px-4 py-3 text-sm text-slate-500">Gray: Disabled</div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 rounded-3xl bg-slate-50 p-5">
            <div className="grid gap-3 sm:grid-cols-5">
              <input
                type="date"
                value={booking.date}
                onChange={(e) => setBooking((prev) => ({ ...prev, date: e.target.value }))}
                className="rounded-3xl border border-slate-200 bg-white px-4 py-3"
              />
              <input
                type="time"
                value={booking.startTime}
                onChange={(e) => setBooking((prev) => ({ ...prev, startTime: e.target.value }))}
                className="rounded-3xl border border-slate-200 bg-white px-4 py-3"
              />
              <input
                type="time"
                value={booking.endTime}
                onChange={(e) => setBooking((prev) => ({ ...prev, endTime: e.target.value }))}
                className="rounded-3xl border border-slate-200 bg-white px-4 py-3"
              />
              <button
                type="button"
                onClick={() => setRefreshKey((prev) => prev + 1)}
                className="rounded-3xl bg-primary px-5 py-3 text-white"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="rounded-3xl bg-white p-6 text-slate-600">Loading seats…</div>
            ) : error ? (
              <div className="rounded-3xl bg-red-50 p-6 text-red-700">{error}</div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-5">
                {seats.map((seat) => (
                  <button
                    key={seat.id}
                    type="button"
                    disabled={seat.status === 'disabled'}
                    onClick={() => seat.status !== 'disabled' && setSelectedSeatId(seat.id)}
                    className={`rounded-3xl border p-4 text-sm font-semibold transition ${selectedSeatId === seat.id ? 'border-primary bg-primary/10 text-primary' : statusStyles[seat.status]}`}
                  >
                    {seat.seat_number}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-soft xl:col-span-2">
            <h3 className="text-lg font-semibold text-slate-900">Seat Booking Panel</h3>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 p-5">
                <p className="text-sm text-slate-500">Seat Number</p>
                <p className="mt-2 text-xl font-semibold text-slate-900">{selectedSeat?.seat_number || 'Select seat'}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 p-5">
                <p className="text-sm text-slate-500">Date</p>
                <p className="mt-2 text-xl font-semibold text-slate-900">{booking.date || 'Not chosen'}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 p-5">
                <p className="text-sm text-slate-500">Start Time</p>
                <p className="mt-2 text-xl font-semibold text-slate-900">{booking.startTime || 'Not chosen'}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 p-5">
                <p className="text-sm text-slate-500">End Time</p>
                <p className="mt-2 text-xl font-semibold text-slate-900">{booking.endTime || 'Not chosen'}</p>
              </div>
            </div>

            {message && <div className="mt-4 rounded-3xl bg-slate-50 p-4 text-slate-700">{message}</div>}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleBook}
                disabled={actionLoading}
                className="rounded-3xl bg-primary px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {actionLoading ? 'Booking…' : 'Confirm Booking'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedSeatId(null);
                  setBooking({ date: '', startTime: '', endTime: '' });
                  setMessage('');
                }}
                className="rounded-3xl border border-slate-200 px-6 py-3 text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            <h3 className="text-lg font-semibold text-slate-900">Booking Rules</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>One active seat per student</li>
              <li>No double booking of the same seat</li>
              <li>Auto-release after booking end time</li>
            </ul>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export default StudentSeats;
