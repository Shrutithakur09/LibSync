import { NavLink } from 'react-router-dom';
import { FaBook, FaChair, FaChartLine, FaHistory, FaHome, FaMoneyBillWave, FaUsers, FaCog, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';

const navItems = {
  student: [
    { label: 'Dashboard', path: '/dashboard', icon: FaHome },
    { label: 'Seat Reservation', path: '/student/seats', icon: FaChair },
    { label: 'Book Catalog', path: '/student/books', icon: FaBook },
    { label: 'My Reservations', path: '/student/reservations', icon: FaHistory },
    { label: 'Fines', path: '/student/fines', icon: FaMoneyBillWave },
    { label: 'History', path: '/student/history', icon: FaChartLine },
    { label: 'Profile', path: '/student/profile', icon: FaCog },
  ],
  admin: [
    { label: 'Dashboard', path: '/admin', icon: FaHome },
    { label: 'Manage Seats', path: '/admin/seats', icon: FaChair },
    { label: 'Manage Books', path: '/admin/books', icon: FaBook },
    { label: 'Fine Management', path: '/admin/fines', icon: FaMoneyBillWave },
    { label: 'Reservations', path: '/admin/reservations', icon: FaHistory },
    { label: 'User Management', path: '/admin/users', icon: FaUsers },
    { label: 'Analytics', path: '/admin/analytics', icon: FaChartLine },
    { label: 'Profile', path: '/admin/profile', icon: FaCog },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const links = user?.role === 'admin' ? navItems.admin : navItems.student;

  return (
   <aside className="w-72 min-w-[280px] bg-sidebar text-white h-screen sticky top-0 p-6 hidden lg:block border-r border-white/10 backdrop-blur-xl">
    <div className="mb-10">
 <h1 className="text-4xl font-extrabold tracking-wider bg-gradient-to-r from-red-400 via-rose-300 to-red-500 bg-clip-text text-transparent">
    LibSync
  </h1>

 <p className="mt-3 text-sm text-rose-200 leading-6">
    Smart Library Reservation System
  </p>
</div>
      <nav className="space-y-2">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
`group flex items-center gap-3 rounded-2xl px-4 py-3 transition-all duration-300 ${
isActive
? 'bg-gradient-to-r from-red-700 to-rose-600 text-white shadow-lg shadow-red-900/30'
: 'text-slate-300 hover:bg-white/10 hover:text-white'
}`
}
            >
             <Icon className="text-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={logout}
       className="mt-10 flex items-center justify-center gap-3 w-full rounded-2xl bg-gradient-to-r from-red-700 to-rose-600 px-4 py-3 font-semibold text-white transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-900/30"
      >
        <FaSignOutAlt />
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;
