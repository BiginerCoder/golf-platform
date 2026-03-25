import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: '⊞', end: true },
  { to: '/admin/users', label: 'Users', icon: '👥' },
  { to: '/admin/draws', label: 'Draws', icon: '🎱' },
  { to: '/admin/charities', label: 'Charities', icon: '💚' },
  { to: '/admin/winners', label: 'Winners', icon: '🏆' },
  { to: '/admin/reports', label: 'Reports', icon: '📊' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-dark-800 border-r border-dark-600 flex flex-col fixed top-0 left-0 h-full z-40">
        <div className="p-4 border-b border-dark-600">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">A</span>
            </div>
            <span className="font-display font-bold text-white text-sm">Admin Panel</span>
          </div>
          <p className="text-xs text-gray-500 mt-1.5 truncate">{user?.email}</p>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-dark-600 space-y-1">
          <NavLink to="/" className="sidebar-link text-xs">← Back to site</NavLink>
          <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-900/20">
            <span>↩</span> Log out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-56 min-h-screen">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
