# Sanal Danışan — Yapay Zekâ Destekli Psikolojik Danışmanlık Simülasyonu (DEMO)

Psikolojik danışmanlık öğrencilerinin farklı danışan profilleriyle güvenli ortamda görüşme pratiği yapabilmesi için **React + Vite + JavaScript + React Router + LocalStorage** kullanılarak geliştirilmiş responsive web uygulamasıdır.

## Roller
- **Yapay Zekâ:** Sanal danışan rolünde
- **Öğrenci:** Psikolojik danışman rolünde

## 5 Ana Ekran
1. **Öğrenci Giriş Ekranı** (`/giris` — `src/pages/LoginPage.jsx`)
2. **Ana Sayfa** (`/anasayfa` — `src/pages/HomePage.jsx`)
3. **Yapay Zekâ Danışan Karakterleri** (`/danisanlar` — `src/pages/ClientsPage.jsx`)
   - Kaygılı Danışan (Elif Kaya)
   - Öfkeli Danışan (Mert Demir)
   - Üzgün Danışan (Zeynep Arslan)
   - İçe Kapanık Danışan (Can Yılmaz)
   - Dirençli Danışan (Deniz Aydın)
4. **Öğrenci ve Sanal Danışan Sohbet Ekranı** (`/sohbet/:clientId` — `src/pages/ChatPage.jsx`)
5. **Görüşme Değerlendirme ve Gelişim Raporu** (`/rapor/:reportId` — `src/pages/ReportPage.jsx`)

## Klasör Yapısı
```
src/
├── components/
│   ├── AppShell.jsx
│   ├── BrandLogo.jsx
│   ├── ClientAvatar.jsx
│   └── CompetencyCard.jsx
├── data/
│   └── clientsData.js
├── pages/
│   ├── LoginPage.jsx
│   ├── HomePage.jsx
│   ├── ClientsPage.jsx
│   ├── ChatPage.jsx
│   └── ReportPage.jsx
├── services/
│   ├── aiService.js
│   ├── mockAIService.js
│   └── storageService.js
├── styles/
│   └── global.css
├── App.jsx
└── main.jsx
```

## Kurulum ve Çalıştırma
1. Bilgisayarınızda **Node.js (LTS)** ve **npm** kurulu olduğundan emin olun:
   ```powershell
   node -v
   npm -v
   ```
2. Proje klasöründe bağımlılıkları yükleyin:
   ```powershell
   npm install
   ```
3. Geliştirme sunucusunu başlatın:
   ```powershell
   npm run dev
   ```
4. Tarayıcıdan `http://localhost:5173` adresini açın.

## Gerçek Yapay Zekâ API Altyapısı Hakkında
- Uygulama şu anda tamamen çalışan **Demo Simülasyon Motoru** (`src/services/mockAIService.js`) ile çalışır.
- İleride gerçek yapay zekâ entegrasyonu için `src/services/aiService.js` hazır yapıdadır. API anahtarlarının güvenliği için anahtar frontend koduna yazılmamalı, kendi backend proxy sunucunuz üzerinden `VITE_AI_PROXY_URL` ile bağlanmalıdır.
- Değerlendirme raporları demo algoritmasıyla üretilir; klinik veya uzman değerlendirmesi yerine geçmez.
