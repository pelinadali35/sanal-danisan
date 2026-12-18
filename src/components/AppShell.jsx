import { FileBarChart2, Home, LogOut, UserCheck, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function AppShell({ student, onLogout, latestReportId, children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/anasayfa';
  const isClients = location.pathname.startsWith('/danisanlar');
  const isReport = location.pathname.startsWith('/rapor');

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div
            className="topbar-brand"
            onClick={() => navigate('/anasayfa')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') navigate('/anasayfa');
            }}
          >
            <BrandLogo size="md" />
          </div>

          <nav className="topbar-nav" aria-label="Ana menü">
            <button
              type="button"
              className={`nav-pill ${isHome ? 'active' : ''}`}
              onClick={() => navigate('/anasayfa')}
            >
              <Home size={16} />
              Ana Sayfa
            </button>
            <button
              type="button"
              className={`nav-pill ${isClients ? 'active' : ''}`}
              onClick={() => navigate('/danisanlar')}
            >
              <Users size={16} />
              Danışan Seç
            </button>
            {latestReportId && (
              <button
                type="button"
                className={`nav-pill ${isReport ? 'active' : ''}`}
                onClick={() => navigate(`/rapor/${latestReportId}`)}
              >
                <FileBarChart2 size={16} />
                Son Rapor
              </button>
            )}
          </nav>

          <div className="topbar-user">
            {student && (
              <div className="student-chip" title={`Öğrenci No: ${student.studentNumber}`}>
                <UserCheck size={15} />
                <span className="student-chip-text">{student.fullName}</span>
              </div>
            )}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onLogout}
              title="Çıkış Yap"
            >
              <LogOut size={15} />
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      <main className="page-container">{children}</main>

      <nav className="mobile-bottom-nav" aria-label="Mobil alt menü">
        <button
          type="button"
          className={`mobile-nav-btn ${isHome ? 'active' : ''}`}
          onClick={() => navigate('/anasayfa')}
        >
          <Home size={19} />
          <span>Ana Sayfa</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${isClients ? 'active' : ''}`}
          onClick={() => navigate('/danisanlar')}
        >
          <Users size={19} />
          <span>Danışanlar</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${isReport ? 'active' : ''}`}
          onClick={() => {
            if (latestReportId) {
              navigate(`/rapor/${latestReportId}`);
            } else {
              navigate('/danisanlar');
            }
          }}
        >
          <FileBarChart2 size={19} />
          <span>{latestReportId ? 'Son Rapor' : 'Görüşme'}</span>
        </button>
      </nav>
    </div>
  );
}
