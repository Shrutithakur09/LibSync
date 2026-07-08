import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useState } from 'react';

const DashboardShell = ({ children }) => {
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <div className={`${theme === 'dark' ? 'dark' : ''}`}>
      <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="lg:flex">
          <Sidebar />
          <main className="flex-1 p-6 lg:p-8">
          <Navbar onToggleTheme={toggleTheme} theme={theme} />
            <div className="mt-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardShell;
