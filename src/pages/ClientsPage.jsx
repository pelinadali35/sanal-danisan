import { ArrowLeft, ArrowRight, Gauge, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ClientAvatar from '../components/ClientAvatar';
import { useState } from 'react';
import { getAllClients, saveCustomClient } from '../data/clientsData';

export default function ClientsPage({ student }) {
  const navigate = useNavigate();
  const [clients, setClients] = useState(getAllClients);
  const [showForm, setShowForm] = useState(false);

  const fieldStyle = {
    width: '100%',
    padding: 12,
    border: '1px solid #D8CBEA',
    borderRadius: 10,
    fontSize: '0.95rem',
    boxSizing: 'border-box'
  };

  function handleCreateClient(e) {
    e.preventDefault();

    const data = new FormData(e.currentTarget);
    const level = Number(data.get('difficulty'));

    const client = {
      id: 'custom-' + Date.now(),
      type: 'kaygili',
      name: data.get('name'),
      age: Number(data.get('age')),
      roleTitle: data.get('role'),
      shortDescription: data.get('description'),
      scenarioSummary: data.get('story'),
      openingMessage: data.get('opening'),
      openingEmotion: data.get('emotion'),
      initialTrustLevel: Number(data.get('trust')),
      difficulty: ['Kolay', 'Orta', 'Zor'][level - 1] + ' Seviye',
      difficultyLevel: level,
      avatarBg: '#EFE7FA',
      avatarColor: '#7652A8',
      iconName: 'activity',
      voiceSettings: {
        pitch: 1,
        rate: 0.95,
        toneLabel: 'Doğal ses tonu'
      },
      counselorTips: [
        'Empatik ve yargılamadan yaklaşın.',
        'Açık uçlu sorular sorun.'
      ],
      quickSuggestions: [
        'Bugün nasıl hissediyorsun?',
        'Bana biraz kendinden bahseder misin?'
      ]
    };

    saveCustomClient(client);
    setClients(getAllClients());
    setShowForm(false);
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
        marginBottom: 16
      }}>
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

          <p style={{
            fontSize: '0.9rem',
            color: '#6E6280',
            marginTop: 4
          }}>
            Sayın {student.fullName}, görüşme pratiği yapmak istediğiniz danışan profilini seçin.
          </p>
        </div>

        <span className="badge">
          <Sparkles size={14} />
          {clients.length} Farklı Klinik Profil
        </span>
      </div>

      <button
        type="button"
        className="btn btn-primary"
        style={{ marginBottom: 16 }}
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? 'Formu Kapat' : '+ Yeni Danışan Oluştur'}
      </button>

      {showForm && (
        <form
          className="card"
          onSubmit={handleCreateClient}
          style={{
            padding: 24,
            marginBottom: 24,
            display: 'grid',
            gap: 12
          }}
        >
          <h2 style={{ color: '#7652A8' }}>
            Yeni Danışan Oluştur
          </h2>

          <p style={{ color: '#6E6280' }}>
            Kendi kurgusal danışan karakterinizi oluşturun.
            Gerçek hasta bilgileri girmeyiniz.
          </p>

          <label>Danışanın Adı</label>
          <input
            name="name"
            placeholder="Örn: Ayşe Yılmaz"
            style={fieldStyle}
            required
          />

          <label>Yaşı</label>
          <input
            name="age"
            type="number"
            min="18"
            max="100"
            placeholder="Örn: 25"
            style={fieldStyle}
            required
          />

          <label>Danışan Karakteri</label>
          <input
            name="role"
            placeholder="Örn: Travma yaşamış danışan"
            style={fieldStyle}
            required
          />

          <label>Karakter Özellikleri</label>
          <textarea
            name="description"
            placeholder="Danışanın kişilik özellikleri..."
            style={fieldStyle}
            rows={3}
            required
          />

          <label>Yaşam Öyküsü ve Başvuru Nedeni</label>
          <textarea
            name="story"
            placeholder="Danışanın geçmişi ve yaşadığı sorunlar..."
            style={fieldStyle}
            rows={4}
            required
          />

          <label>İlk Konuşma Cümlesi</label>
          <textarea
            name="opening"
            placeholder="Merhaba, bugün buraya gelmek istedim çünkü..."
            style={fieldStyle}
            rows={3}
            required
          />

          <label>Duygusal Durumu</label>
          <input
            name="emotion"
            placeholder="Örn: Üzgün, kaygılı, öfkeli"
            style={fieldStyle}
            required
          />

          <label>Zorluk Seviyesi</label>
          <select
            name="difficulty"
            defaultValue="2"
            style={fieldStyle}
          >
            <option value="1">Kolay</option>
            <option value="2">Orta</option>
            <option value="3">Zor</option>
          </select>

          <label>Başlangıç Güven Puanı (%)</label>
          <input
            name="trust"
            type="number"
            min="0"
            max="100"
            defaultValue="50"
            style={fieldStyle}
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
          >
            Danışanı Oluştur
          </button>
        </form>
      )}

      <div className="clients-grid">
        {clients.map((client) => (
          <article
            key={client.id}
            className="card client-card"
          >
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12
              }}>
                <ClientAvatar client={client} size={52} />

                <div>
                  <span
                    className="badge"
                    style={{
                      backgroundColor: client.avatarBg,
                      color: client.avatarColor,
                      marginBottom: 5
                    }}
                  >
                    {client.roleTitle}
                  </span>

                  <h2 style={{
                    fontSize: '1.08rem',
                    fontWeight: 800
                  }}>
                    {client.name}, {client.age}
                  </h2>
                </div>
              </div>

              <p style={{
                marginTop: 12,
                fontSize: '0.88rem',
                color: '#30283B',
                lineHeight: 1.5,
                fontWeight: 500
              }}>
                {client.shortDescription}
              </p>

              <p style={{
                marginTop: 8,
                fontSize: '0.81rem',
                color: '#6E6280',
                lineHeight: 1.45
              }}>
                {client.scenarioSummary}
              </p>
            </div>

            <div style={{
              borderTop: '1px solid #E5DCF2',
              paddingTop: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#5A3B86'
              }}>
                <Gauge size={15} />
                <span>{client.difficulty}</span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/sohbet/' + client.id)}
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