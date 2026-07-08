import DashboardShell from '../../components/layout/DashboardShell';
import useApi from '../../hooks/useApi';

const StudentHistory = () => {
  const { data, loading, error } = useApi('/student/history');
  const seatHistory = data?.seatHistory || [];
  const bookHistory = data?.bookHistory || [];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-900">History</h2>
          <p className="mt-2 text-slate-500">Review past seat bookings and book history.</p>
        </div>

        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading history…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
          <h3 className="text-lg font-semibold text-slate-900">Seat Booking History</h3>
          <table className="w-full min-w-[640px] text-left text-sm text-slate-600 mt-4">
            <thead>
              <tr>
                <th className="pb-3 font-semibold">Seat</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold">Time</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {seatHistory.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500">No seat history found.</td>
                </tr>
              ) : (
                seatHistory.map((row) => (
                  <tr key={row.id} className="border-t border-slate-200">
                    <td className="py-4 font-medium text-slate-900">{row.item}</td>
                    <td>{row.date}</td>
                    <td>{row.startTime}–{row.endTime}</td>
                    <td>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${row.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : row.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
          <h3 className="text-lg font-semibold text-slate-900">Book History</h3>
          <table className="w-full min-w-[640px] text-left text-sm text-slate-600 mt-4">
            <thead>
              <tr>
                <th className="pb-3 font-semibold">Book</th>
                <th className="pb-3 font-semibold">Issue Date</th>
                <th className="pb-3 font-semibold">Due Date</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookHistory.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500">No book history found.</td>
                </tr>
              ) : (
                bookHistory.map((row) => (
                  <tr key={row.id} className="border-t border-slate-200">
                    <td className="py-4 font-medium text-slate-900">{row.item}</td>
                    <td>{row.date}</td>
                    <td>{row.dueDate}</td>
                    <td>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${row.status === 'returned' ? 'bg-emerald-100 text-emerald-700' : row.status === 'issued' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
};

export default StudentHistory;
