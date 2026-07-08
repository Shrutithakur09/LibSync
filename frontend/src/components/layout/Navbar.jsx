import { FaBell, FaMoon, FaSun } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { useState, useEffect } from 'react';
import api from '../../utils/api';

const Navbar = ({ onToggleTheme, theme }) => {
  const { user } = useAuth();

  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        if (user?.role !== 'admin') return;

        const { data } = await api.get('/admin/notifications');
        setNotifications(data.notifications || []);
      } catch (err) {
        console.error('Failed to load notifications', err);
      }
    };

    fetchNotifications();
  }, [user]);

  useEffect(() => {
    if (!window.socket) return;

    const receiveNotification = (data) => {
      setNotifications((prev) => [data, ...prev]);
    };

    window.socket.on('notification', receiveNotification);

    return () => {
      window.socket.off('notification', receiveNotification);
    };
  }, [user]);

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  return (
    <header className="flex flex-col gap-4 py-5 px-6 bg-white/75 backdrop-blur-2xl border border-red-100 shadow-card sticky top-0 z-20 dark:bg-[#1A0E12]/80 dark:border-[#3B1D24]">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-xl font-semibold text-[#4A0F1E] dark:text-rose-100">
            Dashboard
          </h1>

          <p className="text-sm text-[#8A5B63] dark:text-rose-200">
            Manage your reservations and library tasks from one place.
          </p>

        </div>

        <div className="flex items-center gap-3">

          {/* Theme Button */}

          <button
            onClick={onToggleTheme}
            className="rounded-2xl bg-red-50 p-3 text-[#7A1F2C] hover:bg-red-100 transition-all duration-300 hover:scale-105 dark:bg-[#231216] dark:text-rose-100"
          >
            {theme === 'dark' ? <FaSun /> : <FaMoon />}
          </button>

          {/* Notification */}

          <div className="relative">

            <button
              onClick={async () => {
                setShowNotifications((prev) => !prev);

                try {
                  await api.put('/admin/notifications/read');

                  setNotifications((prev) =>
                    prev.map((item) => ({
                      ...item,
                      is_read: 1,
                    }))
                  );
                } catch (err) {
                  console.error(err);
                }
              }}
              className="relative rounded-full bg-red-50 p-3 text-[#7A1F2C] hover:bg-red-100 transition-all duration-300 hover:scale-105 dark:bg-[#231216] dark:text-rose-100"
            >
              <FaBell />

              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center">
                  {unreadCount}
                </span>
              )}

            </button>

            {showNotifications && (

              <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-white/90 backdrop-blur-xl border border-red-100 shadow-card z-50 dark:bg-[#1A0E12] dark:border-[#3B1D24]">

                <div className="p-4 border-b border-red-100 font-semibold text-[#4A0F1E] dark:text-rose-100 dark:border-[#3B1D24]">
                  Notifications
                </div>

                <div className="max-h-80 overflow-y-auto">

                  {notifications.length === 0 ? (

                    <div className="p-4 text-[#8A5B63] dark:text-rose-300">
                      No notifications
                    </div>

                  ) : (

                    notifications.map((item, index) => (

                      <div
                        key={item.id || index}
                        className={`border-b border-red-100 px-4 py-3 hover:bg-red-50 dark:border-[#3B1D24] dark:hover:bg-[#2B171D] transition-all duration-300 ${
                          !item.is_read
                            ? 'bg-red-50 dark:bg-[#2B171D]'
                            : ''
                        }`}
                      >

                        <p className="font-medium text-[#4A0F1E] dark:text-rose-100">
                          {item.title}
                        </p>

                        <p className="text-sm text-[#8A5B63] dark:text-rose-200">
                          {item.message}
                        </p>

                        <p className="mt-1 text-xs text-[#B27A84] dark:text-rose-300">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : item.time
                            ? new Date(item.time).toLocaleString()
                            : 'Just now'}
                        </p>

                      </div>

                    ))

                  )}

                </div>

              </div>

            )}

          </div>
                    {/* User Menu */}

          <div className="relative">

            <button
              onClick={() => setShowMenu((prev) => !prev)}
              className="flex items-center gap-3 rounded-2xl bg-red-50 px-4 py-2 text-[#7A1F2C] hover:bg-red-100 transition-all duration-300 hover:scale-105 dark:bg-[#231216] dark:text-rose-100"
            >

              <div className="h-8 w-8 rounded-full bg-primary/20 text-primary grid place-items-center font-semibold">
                {user?.name?.charAt(0) || 'U'}
              </div>

              <div className="text-left">

                <p className="text-sm font-semibold">
                  {user?.name}
                </p>

                <p className="text-xs text-[#8A5B63] dark:text-rose-300">
                  {user?.role}
                </p>

              </div>

            </button>

            {showMenu && (

              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white/90 backdrop-blur-xl border border-red-100 p-4 shadow-card dark:bg-[#1A0E12] dark:border-[#3B1D24]">

                <p className="text-sm text-[#8A5B63] dark:text-rose-300">
                  Signed in as
                </p>

                <p className="mt-1 font-semibold text-[#4A0F1E] dark:text-rose-100 break-all">
                  {user?.email}
                </p>

              </div>

            )}

          </div>

        </div>

      </div>

    </header>
  );
};

export default Navbar;