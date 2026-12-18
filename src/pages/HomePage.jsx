import {
  ArrowRight,
  Award,
  CalendarClock,
  ChevronRight,
  MessageSquarePlus,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ClientAvatar from '../components/ClientAvatar';
import { getClientById } from '../data/clientsData';

function formatDateTime(isoString) {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export default function HomePage({ student, reports, onDeleteReport }) {
  const navigate = useNavigate();

  const totalSessions = reports.length;
  const averageScore = totalSessions
    ? Math.round(reports.reduce((sum, r) => sum + r.overallScore, 0) / totalSessions)
    : 0;
  const bestScore = totalSessions
    ? Math.max(...reports.map((r) => r.overallScore))
    : 0;

  // Öğrencinin gelişim alanlarını gösteren ortalama yetkinlik istatistikleri
  const competencyAverages = (() => {
    if (!reports.length) return [];
    const buckets = {};
    for (const report of reports) {
      for (const comp of report.competencies || []) {
        if (!buckets[comp.title]) {
          buckets[comp.title] = { sum: 0, count: 0 };
        }
        buckets[comp.title].sum += comp.score;
        buckets[comp.title].count += 1;
      }
    }
    return Object.entries(buckets).map(([title, data]) => ({
      title,
      avg: Math.round(data.sum / data.count),
    }));
  })();

  return (
    <div>
      {/* Hoş Geldin ve Tanıtım Kartı */}
      <section className="hero-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <span className="badge white-translucent" style={{ marginBottom: 12 }}>
              <Sparkles size={14} />
              Öğrenci No: {student.studentNumber} • Demo Sürüm
            </span>
            <h1 style={{ fontSize: '1.7rem', fontWeight: 800, lineHeight: 1.2 }}>
              Hoş geldin, {student.fullName}
            </h1>
            <p
              style={{
                marginTop: 10,
                fontSize: '0.94rem',
                lineHeight: 1.55,
                opacity: 0.94,
              }}
            >
              Sanal Danışan, psikolojik danışmanlık görüşme becerilerinizi gerçekçi
              senaryolarla geliştirmeniz için tasarlanmış bir rol yapma simülasyonudur.
              Beş farklı danışan karakterinden birini seçin, empatik iletişim kurun ve
              görüşme sonunda gelişim raporunuzu inceleyin.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-white"
            onClick={() => navigate('/danisanlar')}
            style={{ alignSelf: 'center' }}
          >
            <MessageSquarePlus size={19} />
            <span>Yeni Görüşme Başlat</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* İstatistikler */}
      <section className="stats-grid" aria-label="Özet istatistikler">
        <div className="stat-card">
          <div className="stat-label">Toplam Görüşme Sayısı</div>
          <div className="stat-value">{totalSessions}</div>
          <div style={{ fontSize: '0.78rem', color: '#6E6280' }}>
            LocalStorage üzerinde kayıtlı oturum
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Ortalama Demo Puanı</div>
          <div className="stat-value">{totalSessions ? `${averageScore}/100` : '-'}</div>
          <div style={{ fontSize: '0.78rem', color: '#6E6280' }}>
            6 yetkinlik başlığı ortalaması
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">En Yüksek Görüşme Puanı</div>
          <div className="stat-value">{totalSessions ? `${bestScore}/100` : '-'}</div>
          <div style={{ fontSize: '0.78rem', color: '#6E6280' }}>
            En güçlü performansınız
          </div>
        </div>
      </section>

      {/* Alt Sütunlar: Önceki Görüşmeler & Gelişim Alanı İstatistikleri */}
      <div className="home-columns">
        <section className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
              gap: 8,
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Önceki Görüşmeler</h2>
              <p style={{ fontSize: '0.82rem', color: '#6E6280' }}>
                Tamamladığınız görüşmelerin raporlarını yeniden inceleyebilirsiniz.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => navigate('/danisanlar')}
            >
              Yeni Başlat
            </button>
          </div>

          {reports.length === 0 ? (
            <div
              style={{
                padding: 22,
                borderRadius: 16,
                backgroundColor: '#F8F5FC',
                border: '1px dashed #C8B6E2',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: '0.9rem', color: '#6E6280', marginBottom: 12 }}>
                Henüz tamamlanmış bir görüşme kaydınız yok. İlk simülasyonunuzu başlatarak
                gelişim raporunuzu oluşturun.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/danisanlar')}
              >
                Danışan Karakteri Seç
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {reports.map((report) => {
                const client = getClientById(report.clientId);
                return (
                  <div
                    key={report.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: 12,
                      borderRadius: 16,
                      border: '1px solid #E5DCF2',
                      backgroundColor: '#FCFAFF',
                    }}
                  >
                    <div
                      onClick={() => navigate(`/rapor/${report.id}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') navigate(`/rapor/${report.id}`);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        flex: 1,
                        cursor: 'pointer',
                        minWidth: 0,
                      }}
                    >
                      <ClientAvatar client={client} size={42} />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.92rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {report.clientRoleTitle} • {report.clientName}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: '0.76rem',
                            color: '#6E6280',
                            marginTop: 2,
                          }}
                        >
                          <CalendarClock size={13} />
                          <span>{formatDateTime(report.createdAt)}</span>
                          <span>• {report.counselorTurnCount} mesaj</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        className="badge"
                        onClick={() => navigate(`/rapor/${report.id}`)}
                        style={{ border: 'none', cursor: 'pointer' }}
                        title="Raporu Görüntüle"
                      >
                        <Award size={13} />
                        <span>{report.overallScore}</span>
                        <ChevronRight size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteReport(report.id)}
                        title="Raporu Sil"
                        aria-label="Raporu sil"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#6E6280',
                          cursor: 'pointer',
                          padding: 6,
                          borderRadius: 8,
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <TrendingUp size={19} color="#7652A8" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Gelişim Alanları Özeti</h2>
          </div>
          <p style={{ fontSize: '0.82rem', color: '#6E6280', marginBottom: 14 }}>
            Görüşmelerinizdeki demo yetkinlik ortalamaları burada birikir.
          </p>

          {competencyAverages.length === 0 ? (
            <div
              style={{
                padding: 18,
                borderRadius: 14,
                backgroundColor: '#F1ECF8',
                fontSize: '0.85rem',
                color: '#5A3B86',
                lineHeight: 1.5,
              }}
            >
              En az bir görüşmeyi tamamladığınızda Empati, Aktif Dinleme, Açık Uçlu Soru
              Kullanımı ve diğer 3 yetkinlikteki ortalama puanlarınız burada görüntülenecektir.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {competencyAverages.map((item) => (
                <div key={item.title}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.83rem',
                      fontWeight: 700,
                    }}
                  >
                    <span>{item.title}</span>
                    <span style={{ color: '#7652A8' }}>{item.avg}/100</span>
                  </div>
                  <div className="progress-track" style={{ margin: '6px 0 0' }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${item.avg}%`,
                        backgroundColor: '#7652A8',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
