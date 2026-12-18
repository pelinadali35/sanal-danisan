import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function LoginPage({ onLogin }) {
  const [fullName, setFullName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [errors, setErrors] = useState({});

  function validate() {
    const nextErrors = {};
    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'Lütfen en az 3 karakterden oluşan adınızı ve soyadınızı girin.';
    }
    if (!/^[a-zA-Z0-9]{4,16}$/.test(studentNumber.trim())) {
      nextErrors.studentNumber = 'Öğrenci numarası en az 4 haneli (harf/rakam) olmalıdır.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    onLogin({
      fullName: fullName.trim(),
      studentNumber: studentNumber.trim(),
      loggedInAt: new Date().toISOString(),
    });
  }

  function handleDemoLogin() {
    onLogin({
      fullName: 'Ayşe Yılmaz',
      studentNumber: '2022104058',
      loggedInAt: new Date().toISOString(),
    });
  }

  return (
    <div className="login-wrapper">
      <div className="login-shell">
        <div className="hero-card login-intro">
          <div>
            <span className="badge white-translucent" style={{ marginBottom: 16 }}>
              <Sparkles size={14} />
              Demo Simülasyon Sürümü
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.15 }}>
              Sanal Danışan
            </h1>
            <p style={{ marginTop: 10, fontSize: '0.95rem', lineHeight: 1.55, opacity: 0.94 }}>
              Psikolojik danışmanlık öğrencilerinin farklı danışan profilleriyle
              güvenli ortamda görüşme pratiği yapması için geliştirilmiş etkileşimli
              rol yapma simülasyonu.
            </p>
          </div>

          <div className="login-feature-list">
            <div className="login-feature-item">
              <CheckCircle2 size={18} />
              <span>Yapay zekâ danışan, siz psikolojik danışman rolündesiniz</span>
            </div>
            <div className="login-feature-item">
              <CheckCircle2 size={18} />
              <span>Kaygılı, öfkeli, üzgün, içe kapanık ve dirençli 5 vaka</span>
            </div>
            <div className="login-feature-item">
              <CheckCircle2 size={18} />
              <span>Görüşme sonunda 6 yetkinlik alanında otomatik demo raporu</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: 20 }}>
            <BrandLogo size="lg" />
          </div>

          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 4 }}>
            Öğrenci Girişi
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#6E6280', marginBottom: 20 }}>
            Simülasyona başlamak için öğrenci bilgilerinizi girin (demo giriş).
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="studentName" className="form-label">
                Öğrenci Adı Soyadı
              </label>
              <input
                id="studentName"
                type="text"
                className={`form-input ${errors.fullName ? 'error' : ''}`}
                placeholder="Örn: Zeynep Kaya"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                }}
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="studentNumber" className="form-label">
                Öğrenci Numarası
              </label>
              <input
                id="studentNumber"
                type="text"
                className={`form-input ${errors.studentNumber ? 'error' : ''}`}
                placeholder="Örn: 2022104058"
                value={studentNumber}
                onChange={(e) => {
                  setStudentNumber(e.target.value);
                  if (errors.studentNumber) {
                    setErrors((prev) => ({ ...prev, studentNumber: '' }));
                  }
                }}
              />
              {errors.studentNumber && (
                <span className="form-error">{errors.studentNumber}</span>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <span>Giriş Yap</span>
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                className="btn btn-outline"
                style={{ width: '100%' }}
                onClick={handleDemoLogin}
              >
                Demo Öğrenci ile Hızlı Giriş
              </button>
            </div>
          </form>

          <div
            style={{
              marginTop: 18,
              padding: 12,
              borderRadius: 12,
              backgroundColor: '#F1ECF8',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.78rem',
              color: '#5A3B86',
            }}
          >
            <ShieldCheck size={17} style={{ flexShrink: 0 }} />
            <span>
              Demo modunda bilgileriniz yalnızca tarayıcınızdaki LocalStorage üzerinde
              saklanır.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
