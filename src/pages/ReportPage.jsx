import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  Lightbulb,
  MessageSquarePlus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ClientAvatar from '../components/ClientAvatar';
import CompetencyCard from '../components/CompetencyCard';
import { getClientById } from '../data/clientsData';

function formatDate(isoString) {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

function formatDuration(seconds) {
  const mins = String(Math.floor((seconds || 0) / 60)).padStart(2, '0');
  const secs = String((seconds || 0) % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function ReportPage({ student, reports }) {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const [showTranscript, setShowTranscript] = useState(false);

  const report =
    reports.find((item) => item.id === reportId) || reports[0] || null;

  if (!report) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36 }}>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 8 }}>
          Görüntülenecek Rapor Bulunamadı
        </h1>
        <p style={{ color: '#6E6280', marginBottom: 20 }}>
          Henüz tamamlanmış bir görüşmeniz bulunmuyor. Yeni bir sanal danışan seçerek
          görüşmeye başlayabilirsiniz.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/danisanlar')}
          >
            Yeni Görüşme Başlat
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/anasayfa')}
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  const client = getClientById(report.clientId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => navigate('/anasayfa')}
        >
          <ArrowLeft size={15} />
          <span>Ana Sayfaya Dön</span>
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/danisanlar')}
        >
          <MessageSquarePlus size={15} />
          <span>Yeni Görüşme Başlat</span>
        </button>
      </div>

      {/* Açık Demo Bilgilendirmesi */}
      <div className="demo-disclaimer" role="note">
        <Info size={20} color="#7652A8" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>Demo Algoritma Bildirimi:</strong> Bu rapordaki tüm puanlar,
          güçlü yönler ve öneriler eğitim amaçlı bir <strong>demo algoritması</strong>{' '}
          tarafından üretilmiştir. Gerçek bir uzman süpervizyonu veya klinik
          değerlendirme niteliği taşımaz.
        </div>
      </div>

      {/* Genel Puan Başlık Kartı */}
      <section className="hero-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                color: '#7652A8',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                border: '4px solid #C8B6E2',
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1 }}>
                {report.overallScore}
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#6E6280' }}>
                GENEL PUAN
              </span>
            </div>

            <div>
              <span className="badge white-translucent" style={{ marginBottom: 8 }}>
                <Sparkles size={13} />
                {report.clientRoleTitle} • {report.clientName}
              </span>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                Görüşme Değerlendirme ve Gelişim Raporu
              </h1>
              <p style={{ fontSize: '0.85rem', opacity: 0.92, marginTop: 4 }}>
                Öğrenci: {student.fullName} ({student.studentNumber}) •{' '}
                {formatDate(report.createdAt)}
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              background: 'rgba(255,255,255,0.16)',
              padding: '10px 14px',
              borderRadius: 14,
              fontSize: '0.84rem',
              fontWeight: 700,
            }}
          >
            <Clock size={16} />
            <span>Süre: {formatDuration(report.durationSeconds)}</span>
            <span>• {report.counselorTurnCount} mesaj</span>
            <span>• Güven: %{report.finalTrustLevel}</span>
          </div>
        </div>
      </section>

      {/* Görüşmenin Kısa Özeti */}
      <section className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <ClientAvatar client={client} size={38} />
          <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Görüşmenin Kısa Özeti</h2>
        </div>
        <p style={{ fontSize: '0.92rem', color: '#30283B', lineHeight: 1.55 }}>
          {report.summary}
        </p>
      </section>

      {/* 6 Değerlendirme Başlığı */}
      <section>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 4 }}>
          Yetkinlik Bazlı Demo Puanlama (100 Üzerinden)
        </h2>
        <p style={{ fontSize: '0.84rem', color: '#6E6280' }}>
          Altı temel görüşme becerisi için otomatik hesaplanan demo sonuçları:
        </p>

        <div className="competency-grid">
          {report.competencies.map((comp) => (
            <CompetencyCard key={comp.key || comp.title} competency={comp} />
          ))}
        </div>
      </section>

      {/* Başarılı Olunan ve Geliştirilmesi Gereken Alanlar */}
      <div className="home-columns" style={{ marginTop: 0 }}>
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <CheckCircle2 size={20} color="#1E8E68" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
              Başarılı Olunan Alanlar
            </h2>
          </div>
          <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {report.strengths.map((item) => (
              <li
                key={item}
                style={{ fontSize: '0.89rem', color: '#30283B', lineHeight: 1.5 }}
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <AlertCircle size={20} color="#C97A24" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
              Geliştirilmesi Gereken Alanlar
            </h2>
          </div>
          <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {report.improvements.map((item) => (
              <li
                key={item}
                style={{ fontSize: '0.89rem', color: '#30283B', lineHeight: 1.5 }}
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Öğrenciye Yönelik Gelişim Önerileri */}
      <section className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Lightbulb size={20} color="#7652A8" />
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            Öğrenciye Yönelik Gelişim Önerileri
          </h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {report.suggestions.map((suggestion, index) => (
            <div
              key={suggestion}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: 12,
                borderRadius: 14,
                backgroundColor: '#F8F5FC',
                border: '1px solid #E5DCF2',
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  backgroundColor: '#7652A8',
                  color: '#FFFFFF',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {index + 1}
              </span>
              <p style={{ fontSize: '0.88rem', color: '#30283B', lineHeight: 1.5 }}>
                {suggestion}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Görüşme Kaydı (Açılır/Kapanır Transkript) */}
      {Array.isArray(report.transcript) && report.transcript.length > 0 && (
        <section className="card">
          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              color: '#30283B',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1rem' }}>
              <TrendingUp size={18} color="#7652A8" />
              Görüşme Konuşma Kaydı ({report.transcript.length} mesaj)
            </span>
            {showTranscript ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {showTranscript && (
            <div
              style={{
                marginTop: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                maxHeight: 360,
                overflowY: 'auto',
                paddingRight: 4,
              }}
            >
              {report.transcript.map((msg) => {
                const isCounselor = msg.sender === 'counselor';
                return (
                  <div
                    key={msg.id}
                    style={{
                      padding: 12,
                      borderRadius: 14,
                      backgroundColor: isCounselor ? '#F1ECF8' : '#FCFAFF',
                      border: '1px solid #E5DCF2',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: '#7652A8',
                        marginBottom: 4,
                      }}
                    >
                      {isCounselor ? `${student.fullName} (Danışman)` : `${report.clientName} (Danışan)`}{' '}
                      • {formatDate(msg.timestamp)}
                    </div>
                    <div style={{ fontSize: '0.88rem', lineHeight: 1.45 }}>{msg.text}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Alt Eylem Butonları */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/danisanlar')}
        >
          <MessageSquarePlus size={18} />
          <span>Yeni Görüşme Başlat</span>
        </button>

        <button
          type="button"
          className="btn btn-outline"
          onClick={() => navigate('/anasayfa')}
        >
          <ArrowLeft size={18} />
          <span>Ana Sayfaya Dön</span>
        </button>
      </div>
    </div>
  );
}
