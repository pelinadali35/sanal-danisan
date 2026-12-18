import { ArrowLeft, ArrowRight, Gauge, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ClientAvatar from '../components/ClientAvatar';
import { CLIENTS_DATA } from '../data/clientsData';

export default function ClientsPage({ student }) {
  const navigate = useNavigate();

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 16,
        }}
      >
        <div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate('/anasayfa')}
            style={{ marginBottom: 10 }}
          >
            <ArrowLeft size={15} />
            <span>Ana Sayfaya Dön</span>
          </button>
          <h1 style={{ fontSize: '1.55rem', fontWeight: 800 }}>
            Yapay Zekâ Danışan Karakterleri
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#6E6280', marginTop: 4 }}>
            Sayın {student.fullName}, görüşme pratiği yapmak istediğiniz danışan profilini seçin.
          </p>
        </div>

        <span className="badge">
          <Sparkles size={14} />
          5 Farklı Klinik Profil
        </span>
      </div>

      <div className="clients-grid">
        {CLIENTS_DATA.map((client) => (
          <article key={client.id} className="card client-card">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ClientAvatar client={client} size={52} />
                  <div>
                    <span
                      className="badge"
                      style={{
                        backgroundColor: client.avatarBg,
                        color: client.avatarColor,
                        marginBottom: 5,
                      }}
                    >
                      {client.roleTitle}
                    </span>
                    <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                      {client.name}, {client.age}
                    </h2>
                  </div>
                </div>
              </div>

              <p
                style={{
                  marginTop: 12,
                  fontSize: '0.88rem',
                  color: '#30283B',
                  lineHeight: 1.5,
                  fontWeight: 500,
                }}
              >
                {client.shortDescription}
              </p>

              <p
                style={{
                  marginTop: 8,
                  fontSize: '0.81rem',
                  color: '#6E6280',
                  lineHeight: 1.45,
                }}
              >
                {client.scenarioSummary}
              </p>
            </div>

            <div
              style={{
                borderTop: '1px solid #E5DCF2',
                paddingTop: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#5A3B86',
                }}
              >
                <Gauge size={15} />
                <span>{client.difficulty}</span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate(`/sohbet/${client.id}`)}
              >
                <span>Danışanı Seç</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
