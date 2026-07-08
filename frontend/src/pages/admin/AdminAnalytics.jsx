import DashboardShell from '../../components/layout/DashboardShell';
import useApi from '../../hooks/useApi';

const AdminAnalytics = () => {
  const { data, loading, error } = useApi('/admin/analytics');
  const summary = data?.summary || {};
  const popularBooks = data?.popularBooks || [];
  const dailyOccupancy = data?.dailyOccupancy || [];

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-900">Analytics</h2>
          <p className="mt-2 text-slate-500">Review occupancy trends, reservations, and fine collection metrics.</p>
        </div>

        {loading && <div className="rounded-3xl bg-white p-6 shadow-soft text-slate-600">Loading analytics…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        {!loading && !error && (
          <>
            <div className="grid gap-6 xl:grid-cols-4">
              <div className="rounded-3xl bg-white p-6 shadow-soft">
                <p className="text-sm text-slate-500">Total Students</p>
                <p className="mt-4 text-3xl font-semibold text-slate-900">{summary.total_students ?? '0'}</p>
              </div>
              <div className="rounded-3xl bg-white p-6 shadow-soft">
                <p className="text-sm text-slate-500">Total Books</p>
                <p className="mt-4 text-3xl font-semibold text-slate-900">{summary.total_books ?? '0'}</p>
              </div>
              <div className="rounded-3xl bg-white p-6 shadow-soft">
                <p className="text-sm text-slate-500">Active Reservations</p>
                <p className="mt-4 text-3xl font-semibold text-slate-900">{summary.active_reservations ?? '0'}</p>
              </div>
              <div className="rounded-3xl bg-white p-6 shadow-soft">
                <p className="text-sm text-slate-500">Fine Collected</p>
                <p className="mt-4 text-3xl font-semibold text-slate-900">₹{summary.fine_collected ?? '0'}</p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 shadow-soft">
                <h3 className="text-lg font-semibold text-slate-900">Daily Occupancy</h3>
                <div className="mt-6 space-y-4">
                  {dailyOccupancy.length === 0 ? (
                    <div className="rounded-3xl bg-slate-50 p-4 text-slate-600">No occupancy data available.</div>
                  ) : (
                    dailyOccupancy.map((item) => (
                      <div key={item.date} className="space-y-2">
                        <div className="flex items-center justify-between text-sm text-slate-600">
                          <span>{new Date(item.date).toLocaleDateString()}</span>
                          <span>{item.seatsBooked}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(item.seatsBooked, 100)}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-3xl bg-white p-6 shadow-soft">
                <h3 className="text-lg font-semibold text-slate-900">Most Reserved Books</h3>
                <div className="mt-6 space-y-3">
                  {popularBooks.length === 0 ? (
                    <div className="rounded-3xl bg-slate-50 p-4 text-slate-600">No book trends available.</div>
                  ) : (
                    popularBooks.map((book) => (
                      <div key={book.title} className="rounded-3xl border border-slate-200 p-4 text-slate-700">
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-medium text-slate-900">{book.title}</span>
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{book.reservations} reservations</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
};

export default AdminAnalytics;
