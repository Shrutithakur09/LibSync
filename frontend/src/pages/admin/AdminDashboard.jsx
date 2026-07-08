import DashboardShell from '../../components/layout/DashboardShell';
import {
  FaBook,
  FaChair,
  FaChartLine,
  FaUsers,
} from 'react-icons/fa';
import useApi from '../../hooks/useApi';

const AdminDashboard = () => {
  const { data, loading, error } = useApi('/admin/analytics');

  const summary = data?.summary || {};
  const popularBooks = data?.popularBooks || [];
  const recentActivity = data?.recentActivity || [];
  const dailyOccupancy = data?.dailyOccupancy || [];
  const weeklyReservations = data?.weeklyReservations || [];

  const stats = [
    {
      title: 'Total Students',
      value: summary.total_students ?? '—',
      icon: FaUsers,
      color:
        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    },
    {
      title: 'Total Books',
      value: summary.total_books ?? '—',
      icon: FaBook,
      color:
        'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    },
    {
      title: 'Active Reservations',
      value: summary.active_reservations ?? '—',
      icon: FaChair,
      color:
        'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
    },
    {
      title: 'Fine Collected',
      value: `₹${summary.fine_collected ?? 0}`,
      icon: FaChartLine,
      color:
        'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-8">

        {loading && (
         <div className="glass-card fade-up rounded-3xl p-6 text-red-700 dark:text-rose-200">
            Loading dashboard metrics...
          </div>
        )}

        {error && (
          <div className="rounded-3xl bg-red-50 dark:bg-[#2B171D] p-6 text-red-700 dark:text-red-300 shadow-soft">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>

            {/* ================= Stats ================= */}

            <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

              {stats.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="
                      glass-card
                      hover-card
                      rounded-3xl
                      p-6
                      border
                      border-red-100
                      dark:border-[#3B1D24]
                      transition-all
                      duration-300
                      hover:-translate-y-2
                      hover:scale-[1.02]
                      hover:shadow-2xl
                    "
                  >

                    <div
                      className={`
                        inline-flex
                        h-14
                        w-14
                        items-center
                        justify-center
                        rounded-2xl
                        ${card.color}
                      `}
                    >
                      <Icon size={22} />
                    </div>

                    <p className="mt-5 text-sm uppercase tracking-[0.2em] text-[#9B5C66] dark:text-rose-300">
                      {card.title}
                    </p>

                    <p className="mt-3 text-4xl font-bold text-[#5C1020] dark:text-rose-100">
                      {card.value}
                    </p>

                  </div>
                );
              })}

            </section>
                        {/* ================= Daily Occupancy & Weekly Reservations ================= */}

            <section className="grid gap-6 md:grid-cols-2">

              {/* Daily Seat Occupancy */}

              <div className="glass-card hover-card rounded-3xl border border-red-100 dark:border-[#3B1D24] p-6">

                <h2 className="text-xl font-bold text-[#5C1020] dark:text-rose-100">
                  Daily Seat Occupancy
                </h2>

                <div className="mt-6 space-y-4">

                  {dailyOccupancy.length === 0 ? (

                    <div className="rounded-2xl bg-red-50 dark:bg-[#2B171D] p-4 text-[#7B3A46] dark:text-rose-200">
                      No occupancy data available.
                    </div>

                  ) : (

                    dailyOccupancy.map((row) => (

                      <div
                        key={row.date}
                        className="space-y-2"
                      >

                        <div className="flex items-center justify-between text-sm text-[#7B3A46] dark:text-rose-300">

                          <span>
                            {new Date(row.date).toLocaleDateString()}
                          </span>

                          <span className="font-semibold">
                            {row.seatsBooked}
                          </span>

                        </div>

                        <div className="h-2 rounded-full bg-red-100 dark:bg-[#2B171D]">

                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-red-700 via-rose-500 to-pink-500 transition-all duration-500"
                            style={{
                              width: `${Math.min(row.seatsBooked, 100)}%`,
                            }}
                          />

                        </div>

                      </div>

                    ))

                  )}

                </div>

              </div>

              {/* Weekly Reservations */}

              <div className="glass-card hover-card rounded-3xl border border-red-100 dark:border-[#3B1D24] p-6">

                <h2 className="text-xl font-bold text-[#5C1020] dark:text-rose-100">
                  Weekly Reservations
                </h2>

                <div className="mt-6 space-y-4">

                  {weeklyReservations.length === 0 ? (

                    <div className="rounded-2xl bg-red-50 dark:bg-[#2B171D] p-4 text-[#7B3A46] dark:text-rose-200">
                      No weekly reservation data available.
                    </div>

                  ) : (

                    weeklyReservations.map((row) => (

                      <div
                        key={row.day}
                        className="space-y-2"
                      >

                        <div className="flex items-center justify-between text-sm text-[#7B3A46] dark:text-rose-300">

                          <span>{row.day}</span>

                          <span className="font-semibold">
                            {row.reservations}
                          </span>

                        </div>

                        <div className="h-2 rounded-full bg-red-100 dark:bg-[#2B171D]">

                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-red-700 via-red-500 to-orange-400 transition-all duration-500"
                            style={{
                              width: `${Math.min(row.reservations, 100)}%`,
                            }}
                          />

                        </div>

                      </div>

                    ))

                  )}

                </div>

              </div>

            </section>
                        {/* ================= Recent Activity ================= */}

            <div className="glass-card hover-card rounded-3xl border border-red-100 dark:border-[#3B1D24] p-6">

              <h2 className="text-xl font-bold text-[#5C1020] dark:text-rose-100">
                Recent Activity
              </h2>

              <div className="mt-6 space-y-4">

                {recentActivity.length === 0 ? (

                  <div className="rounded-2xl bg-red-50 dark:bg-[#2B171D] p-4 text-[#7B3A46] dark:text-rose-200">
                    No recent activity yet.
                  </div>

                ) : (

                  recentActivity.map((item) => (

                    <div
                      key={item.id}
                      className="
                        rounded-2xl
                        border
                        border-red-100
                        dark:border-[#3B1D24]
                        bg-white/60
                        dark:bg-[#231216]/70
                        backdrop-blur-xl
                        p-4
                        transition-all
                        duration-300
                       hover:-translate-y-2 
                       hover:scale-[1.01]
                        hover:shadow-xl
                      "
                    >

                      <p className="text-xs text-[#9B5C66] dark:text-rose-300">
                        {item.date}
                      </p>

                      <p className="mt-2 text-base font-semibold text-[#5C1020] dark:text-rose-100">
                        {item.user} {item.action} {item.resource}
                      </p>

                      <span className="mt-3 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-[#381920] dark:text-rose-200">
                        {item.status}
                      </span>

                    </div>

                  ))

                )}

              </div>

            </div>

            {/* ================= Popular Books ================= */}

            <div className="glass-card hover-card rounded-3xl border border-red-100 dark:border-[#3B1D24] p-6">

              <h2 className="text-xl font-bold text-[#5C1020] dark:text-rose-100">
                Popular Books
              </h2>

              <div className="mt-6 space-y-4">

                {popularBooks.length === 0 ? (

                  <div className="rounded-2xl bg-red-50 dark:bg-[#2B171D] p-4 text-[#7B3A46] dark:text-rose-200">
                    No popular books available.
                  </div>

                ) : (

                  popularBooks.map((book) => (

                    <div
                      key={book.title}
                      className="
                        flex
                        items-center
                        justify-between
                        rounded-2xl
                        border
                        border-red-100
                        dark:border-[#3B1D24]
                        bg-white/60
                        dark:bg-[#231216]/70
                        backdrop-blur-xl
                        p-4
                        transition-all
                        duration-300
                       hover:-translate-y-2
                        hover:scale-[1.01]
                        hover:shadow-xl
                      "
                    >

                      <div>

                        <p className="font-semibold text-[#5C1020] dark:text-rose-100">
                          {book.title}
                        </p>

                      </div>

                      <span className="rounded-full bg-red-100 dark:bg-[#381920] px-4 py-2 text-xs font-semibold text-red-700 dark:text-rose-200">
                        {book.reservations} Reservations
                      </span>

                    </div>

                  ))

                )}

              </div>

            </div>
                      </>
        )}
      </div>
    </DashboardShell>
  );
};

export default AdminDashboard;