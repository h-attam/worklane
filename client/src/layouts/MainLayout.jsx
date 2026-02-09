import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const navItems = [
  { label: 'Dashboard', to: '/' }
];

function MainLayout() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1f2937]">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-2xl font-semibold tracking-tight text-[#0f172a]">
              Worklane
            </Link>
            <span className="rounded-xl border border-[#e2e8f0] bg-[#ecf2ff] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.4em] text-[#1d4ed8]">
              Beta
            </span>
          </div>
          <div className="flex items-center gap-3">
            <nav className="flex gap-3 text-sm font-semibold text-[#475569]">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="rounded-2xl px-4 py-2 transition-colors hover:bg-[#e2e8f0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            {isAuthenticated ? (
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#475569]">
                <span>{user?.name || 'Kullanıcı'}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-2xl border border-transparent bg-[#fef2f2] px-3 py-1 text-[#b91c1c] transition hover:bg-[#fee2e2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef4444]"
                >
                  Çıkış
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-2xl border border-transparent bg-[#e0e7ff] px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#1e3a8a] transition hover:bg-[#dbeafe] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
              >
                Giriş
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-6xl flex-1 flex-col px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
