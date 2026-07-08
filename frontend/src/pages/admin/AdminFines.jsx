import DashboardShell from '../../components/layout/DashboardShell';
import useApi from '../../hooks/useApi';

const AdminFines = () => {
  const { data, loading, error } = useApi('/admin/fines');
  const fines = data?.fines || [];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-slate-900">Fine Management</h2>
          <p className="mt-2 text-slate-500">
            Track student fine payments.
          </p>
        </div>

        {loading && (
          <div className="rounded-3xl bg-white p-6 shadow-soft">
            Loading fines...
          </div>
        )}

        {error && (
          <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b">
                  <th className="pb-3">Student</th>
                  <th className="pb-3">Book</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Due Date</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {fines.map((fine) => (
                  <tr key={fine.id} className="border-b">
                    <td className="py-4">{fine.user}</td>
                    <td>{fine.book || 'N/A'}</td>
                    <td>₹{fine.amount}</td>
                    <td>{new Date(fine.due_date).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          fine.status === 'paid'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {fine.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {fines.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No fines found
                    </td>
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

export default AdminFines;