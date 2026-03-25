import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <span className="text-white font-display font-bold text-sm">G</span>
          </div>
          <span className="font-display font-bold text-white text-lg tracking-tight">
            Golf<span className="text-brand-500">Charity</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/charities" className="nav-link">Charities</Link>
          <Link to="/draws" className="nav-link">Draws</Link>
          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="nav-link text-amber-400 hover:text-amber-300">Admin</Link>
              )}
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <div className="flex items-center gap-3 ml-2 pl-4 border-l border-dark-600">
                <span className="text-sm text-gray-400">{user.name}</span>
                <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4">
                  Log out
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 ml-2">
              <Link to="/login" className="btn-secondary text-sm py-2 px-4">Log in</Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 text-gray-400 hover:text-white"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-dark-800 border-b border-dark-600 px-4 py-4 flex flex-col gap-3">
          <Link to="/charities" className="nav-link py-2" onClick={() => setMenuOpen(false)}>Charities</Link>
          <Link to="/draws" className="nav-link py-2" onClick={() => setMenuOpen(false)}>Draws</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link py-2" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              {isAdmin && <Link to="/admin" className="nav-link py-2 text-amber-400" onClick={() => setMenuOpen(false)}>Admin</Link>}
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="btn-secondary text-sm mt-2">Log out</button>
            </>
          ) : (
            <div className="flex flex-col gap-2 mt-2">
              <Link to="/login" className="btn-secondary text-sm" onClick={() => setMenuOpen(false)}>Log in</Link>
              <Link to="/register" className="btn-primary text-sm" onClick={() => setMenuOpen(false)}>Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
