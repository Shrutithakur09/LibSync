import { Link } from 'react-router-dom';
import { FaBook, FaChair, FaClock, FaChartBar, FaShieldAlt, FaBell } from 'react-icons/fa';

const features = [
  { title: 'Seat Reservation', icon: FaChair, description: 'Reserve study seats with smart schedule control.' },
  { title: 'Book Reservation', icon: FaBook, description: 'Reserve library books and manage due dates.' },
  { title: 'Fine Tracking', icon: FaShieldAlt, description: 'Track overdue fees and payment status easily.' },
  { title: 'Analytics', icon: FaChartBar, description: 'Understand usage and reservations with dashboards.' },
  { title: 'Waitlist', icon: FaClock, description: 'Join waitlists for popular books and get notified.' },
  { title: 'Notifications', icon: FaBell, description: 'Stay informed with reservation alerts and reminders.' },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="text-xl font-bold text-primary">Smart Library</div>
        <div className="flex items-center gap-6 text-slate-600">
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex rounded-full bg-primary/10 px-4 py-1 text-sm font-semibold text-primary">Smart Library Reservation System</span>
            <h1 className="mt-8 text-5xl font-bold tracking-tight text-slate-900">Reserve seats, books and manage your library experience smartly.</h1>
            <p className="mt-6 max-w-xl text-lg text-slate-600">One dashboard for students and librarians with modern reservation workflows, analytics, and real-time control.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/register" className="rounded-2xl bg-primary px-6 py-3 text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90">Get Started</Link>
              <Link to="/login" className="rounded-2xl border border-slate-200 px-6 py-3 text-slate-700 transition hover:bg-slate-100">Login</Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {features.slice(0, 4).map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="glass-card rounded-3xl p-6">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-8 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-lg">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-primary/5 text-primary">
                  <Icon className="text-xl" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-slate-600">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto max-w-6xl px-6 text-slate-500">© 2026 Smart Library Reservation System. Built for responsive student and admin workflows.</div>
      </footer>
    </div>
  );
};

export default LandingPage;
