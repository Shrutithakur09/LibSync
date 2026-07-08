import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';
import useApi from '../../hooks/useApi';

const StudentFines = () => {
  const { user } = useAuth();
  const [payLoading, setPayLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { data, loading, error } = useApi(user ? `/fines/${user.id}` : null, [user]);
  const fines = data?.fines || [];

  const pendingTotal = fines.reduce((sum, fine) => sum + (fine.status === 'unpaid' ? Number(fine.amount) : 0), 0);

  const handlePayFine = async (fineId) => {
    setPayLoading(true);
    setMessage('');
    try {
      const response = await api.post('/fines/pay', { fineId });
      setMessage(response.data.message);
      window.location.reload();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Payment failed');
    } finally {
      setPayLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Fines</h2>
              <p className="mt-2 text-slate-500">Track payment status for overdue books.</p>
            </div>
            <div className="rounded-3xl bg-amber-50 px-6 py-5 text-slate-900 shadow-sm">
              <p className="text-sm uppercase tracking-[0.2em] text-amber-700">Pending Fine</p>
              <p className="mt-2 text-3xl font-semibold">₹{pendingTotal}</p>
            </div>
          </div>
        </div>

        {message && <div className="rounded-3xl bg-slate-50 p-4 text-slate-700">{message}</div>}
        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading fines…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm text-slate-600">
            <thead>
              <tr>
                <th className="pb-3 font-semibold">Book Name</th>
                <th className="pb-3 font-semibold">Due Date</th>
                <th className="pb-3 font-semibold">Days Late</th>
                <th className="pb-3 font-semibold">Fine Amount</th>
                <th className="pb-3 font-semibold">Payment Status</th>
                <th className="pb-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {fines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">No fines found.</td>
                </tr>
              ) : (
                fines.map((fine) => (
                  <tr key={fine.id} className="border-t border-slate-200">
                    <td className="py-4 font-medium text-slate-900">{fine.book_title || 'Library fine'}</td>
                    <td>{fine.due_date}</td>
                    <td>{fine.days_late || 0}</td>
                    <td>₹{fine.amount}</td>
                    <td>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${fine.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {fine.status === 'paid' ? 'Paid' : 'Unpaid'}
                      </span>
                    </td>
                    <td>
                      {fine.status === 'unpaid' ? (
                        <button
                          onClick={() => handlePayFine(fine.id)}
                          disabled={payLoading}
                          className="rounded-3xl bg-primary px-4 py-2 text-white hover:bg-primary/90 disabled:opacity-70"
                        >
                          Pay Fine
                        </button>
                      ) : (
                        <span className="text-slate-500">Done</span>
                      )}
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

export default StudentFines;
