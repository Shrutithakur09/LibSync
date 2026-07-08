import DashboardShell from '../../components/layout/DashboardShell';
import {
  FaBook,
  FaChair,
  FaMoneyBillWave,
  FaHistory,
} from 'react-icons/fa';

import { useAuth } from '../../hooks/useAuth';
import useApi from '../../hooks/useApi';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, loading, error } = useApi('/student/summary');

  const stats = [
    {
      title: 'Reserved Seat',
      value: data?.summary?.upcomingSeat
        ? `${data.summary.upcomingSeat.seatNumber} • ${data.summary.upcomingSeat.startTime}`
        : 'None',
      icon: FaChair,
      color:
        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    },

    {
      title: 'Books Issued',
      value: data?.summary?.booksIssued ?? '0',
      icon: FaBook,
      color:
        'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    },

    {
      title: 'Pending Fine',
      value: `₹${data?.summary?.pendingFine ?? 0}`,
      icon: FaMoneyBillWave,
      color:
        'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    },

    {
      title: 'Total Reservations',
      value: data?.summary?.totalReservations ?? '0',
      icon: FaHistory,
      color:
        'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-8">

        {loading && (
          <div className="glass-card rounded-3xl p-6 text-red-700 dark:text-rose-200">
            Loading dashboard data...
          </div>
        )}

        {error && (
          <div className="rounded-3xl bg-red-50 p-6 text-red-700">
            {error}
          </div>
        )}

        {/* Stats Cards */}

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

          {stats.map((card) => {

            const Icon = card.icon;

            return (

              <div
                key={card.title}
                className="glass-card hover-card rounded-3xl p-6 border border-red-100 dark:border-[#3B1D24]"
              >

                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${card.color}`}
                >
                  <Icon />
                </div>

                <p className="mt-5 text-sm uppercase tracking-[0.2em] text-[#9B5C66] dark:text-rose-300">
                  {card.title}
                </p>

                <p className="mt-3 text-3xl font-bold text-[#5C1020] dark:text-rose-100">
                  {card.value}
                </p>

              </div>

            );
          })}

        </section>
                {/* Welcome + Quick Actions */}

        <section className="grid gap-6 lg:grid-cols-2">

          {/* Welcome Card */}

          <div className="glass-card hover-card rounded-3xl p-6 border border-red-100 dark:border-[#3B1D24]">

            <div className="flex items-center justify-between">

              <div>

                <h2 className="text-2xl font-bold text-[#5C1020] dark:text-rose-100">
                  Welcome back,
                </h2>

                <p className="mt-1 text-lg font-semibold text-red-700 dark:text-rose-300">
                  {user?.name}
                </p>

                <p className="mt-4 text-[#9B5C66] dark:text-rose-300">
                  Your active reservations and upcoming library activity.
                </p>

              </div>

              <span className="rounded-full bg-red-100 px-5 py-2 font-semibold text-red-700 dark:bg-[#40141D] dark:text-rose-200">
                Student
              </span>

            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">

              <div className="rounded-3xl border border-red-100 bg-white/60 dark:bg-[#231216]/60 dark:border-[#3B1D24] p-5">

                <p className="text-sm text-[#9B5C66] dark:text-rose-300">
                  Next Seat
                </p>

                <p className="mt-3 text-xl font-bold text-[#5C1020] dark:text-rose-100">

                  {data?.summary?.upcomingSeat
                    ? `${data.summary.upcomingSeat.seatNumber} • ${data.summary.upcomingSeat.date}`
                    : 'None Scheduled'}

                </p>

              </div>

              <div className="rounded-3xl border border-red-100 bg-white/60 dark:bg-[#231216]/60 dark:border-[#3B1D24] p-5">

                <p className="text-sm text-[#9B5C66] dark:text-rose-300">
                  Due Book
                </p>

                <p className="mt-3 text-xl font-bold text-[#5C1020] dark:text-rose-100">

                  {data?.summary?.nextDueBook
                    ? data.summary.nextDueBook.bookTitle
                    : 'No Due Books'}

                </p>

              </div>

            </div>

          </div>



          {/* Quick Actions */}

          <div className="glass-card hover-card rounded-3xl p-6 border border-red-100 dark:border-[#3B1D24]">

            <h2 className="text-2xl font-bold text-[#5C1020] dark:text-rose-100">
              Quick Actions
            </h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">

              <button
                onClick={() => navigate('/student/seats')}
                className="rounded-2xl bg-gradient-to-r from-red-700 to-rose-600 px-5 py-5 text-left text-white font-semibold shadow-lg transition duration-300 hover:scale-105"
              >
                📍 Book Seat
              </button>

              <button
                onClick={() => navigate('/student/books')}
                className="rounded-2xl border border-red-100 dark:border-[#3B1D24] bg-white dark:bg-[#231216] px-5 py-5 text-left font-semibold text-[#5C1020] dark:text-rose-100 transition duration-300 hover:scale-105"
              >
                📚 Reserve Book
              </button>

              <button
                onClick={() => navigate('/student/reservations')}
                className="rounded-2xl border border-red-100 dark:border-[#3B1D24] bg-white dark:bg-[#231216] px-5 py-5 text-left font-semibold text-[#5C1020] dark:text-rose-100 transition duration-300 hover:scale-105"
              >
                📖 My Reservations
              </button>

              <button
                onClick={() => navigate('/student/fines')}
                className="rounded-2xl border border-red-100 dark:border-[#3B1D24] bg-white dark:bg-[#231216] px-5 py-5 text-left font-semibold text-[#5C1020] dark:text-rose-100 transition duration-300 hover:scale-105"
              >
                💳 Pay Fine
              </button>

            </div>

          </div>

        </section>
                {/* Upcoming Reservations */}

        <section className="grid gap-6 lg:grid-cols-2">

          <div className="glass-card hover-card rounded-3xl p-6 border border-red-100 dark:border-[#3B1D24]">

            <div className="flex items-center justify-between">

              <h2 className="text-2xl font-bold text-[#5C1020] dark:text-rose-100">
                Upcoming Reservations
              </h2>

              <button
                onClick={() => navigate('/student/reservations')}
                className="rounded-full bg-red-100 dark:bg-[#2B171D] px-4 py-2 text-sm font-semibold text-red-700 dark:text-rose-200 transition hover:scale-105"
              >
                See All
              </button>

            </div>

            <div className="mt-6">

              {data?.summary?.upcomingSeat ? (

                <div className="rounded-3xl border border-red-100 dark:border-[#3B1D24] bg-white/60 dark:bg-[#231216]/60 p-5">

                  <p className="text-xl font-bold text-[#5C1020] dark:text-rose-100">
                    {data.summary.upcomingSeat.seatNumber}
                  </p>

                  <p className="mt-2 text-[#9B5C66] dark:text-rose-300">
                    {data.summary.upcomingSeat.date}
                  </p>

                  <p className="text-[#9B5C66] dark:text-rose-300">
                    {data.summary.upcomingSeat.startTime} - {data.summary.upcomingSeat.endTime}
                  </p>

                </div>

              ) : (

                <div className="rounded-3xl border border-red-100 dark:border-[#3B1D24] bg-white/60 dark:bg-[#231216]/60 p-5">

                  <p className="font-bold text-[#5C1020] dark:text-rose-100">
                    No Upcoming Reservations
                  </p>

                  <p className="mt-2 text-[#9B5C66] dark:text-rose-300">
                    Reserve a seat to start studying.
                  </p>

                </div>

              )}

            </div>

          </div>



          {/* Reservation Summary */}

          <div className="glass-card hover-card rounded-3xl p-6 border border-red-100 dark:border-[#3B1D24]">

            <h2 className="text-2xl font-bold text-[#5C1020] dark:text-rose-100">
              Reservation Summary
            </h2>

            <div className="mt-6 space-y-4">

              <div className="rounded-3xl border border-red-100 dark:border-[#3B1D24] bg-white/60 dark:bg-[#231216]/60 p-5">

                <p className="text-[#9B5C66] dark:text-rose-300">
                  Books Issued
                </p>

                <p className="mt-2 text-3xl font-bold text-[#5C1020] dark:text-rose-100">
                  {data?.summary?.booksIssued ?? 0}
                </p>

              </div>

              <div className="rounded-3xl border border-red-100 dark:border-[#3B1D24] bg-white/60 dark:bg-[#231216]/60 p-5">

                <p className="text-[#9B5C66] dark:text-rose-300">
                  Pending Fine
                </p>

                <p className="mt-2 text-3xl font-bold text-[#5C1020] dark:text-rose-100">
                  ₹{data?.summary?.pendingFine ?? 0}
                </p>

              </div>

              <div className="rounded-3xl border border-red-100 dark:border-[#3B1D24] bg-white/60 dark:bg-[#231216]/60 p-5">

                <p className="text-[#9B5C66] dark:text-rose-300">
                  Total Reservations
                </p>

                <p className="mt-2 text-3xl font-bold text-[#5C1020] dark:text-rose-100">
                  {data?.summary?.totalReservations ?? 0}
                </p>

              </div>

            </div>

          </div>

        </section>

      </div>
    </DashboardShell>
  );
};

export default StudentDashboard;