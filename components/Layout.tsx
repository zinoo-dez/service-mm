
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Explore', icon: 'fa-house' },
    { path: '/bookings', label: 'Bookings', icon: 'fa-calendar-check' },
    { path: '/ai-help', label: 'AI Helper', icon: 'fa-robot' },
    { path: '/profile', label: 'Profile', icon: 'fa-user' },
  ];

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-white shadow-xl relative overflow-hidden">
      {/* Header */}
      <header className="px-4 py-4 border-b bg-white sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-1.5 rounded-lg">
            <i className="fa-solid fa-wrench"></i>
          </div>
          <h1 className="text-xl font-bold text-slate-800">ProService<span className="text-blue-600">.MM</span></h1>
        </div>
        <button className="text-slate-500 hover:text-blue-600">
          <i className="fa-solid fa-bell text-xl"></i>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t px-6 py-3 flex justify-between items-center z-50">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center gap-1 transition-colors ${
              location.pathname === item.path ? 'text-blue-600' : 'text-slate-400 hover:text-blue-400'
            }`}
          >
            <i className={`fa-solid ${item.icon} text-xl`}></i>
            <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
