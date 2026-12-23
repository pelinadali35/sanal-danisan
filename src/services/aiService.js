import { mockAIService } from './mockAIService';

/**
 * Yapay Zekâ Servis Katmanı (aiService.js)
 *
 * GÜVENLİK NOTU:
 * Gerçek yapay zekâ API anahtarları ASLA frontend kodunda tutulmaz.
 * İleride canlı API entegrasyonu yapılacağında istekler kendi güvenli backend sunucunuza
 * (örn. VITE_AI_PROXY_URL üzerinden /api/ai/chat ve /api/ai/evaluate) yönlendirilmelidir.
 *
 * Şu anki aşamada tüm çağrılar varsayılan olarak Demo Simülasyon Motoru (mockAIService)
 * üzerinden çalışır.
 */

const AI_PROXY_URL = import.meta.env.VITE_AI_PROXY_URL || '';

export const aiService = {
  getMode() {
    return AI_PROXY_URL ? 'proxy-api' : 'demo';
  },

  getProxyBaseUrl() {
    return AI_PROXY_URL;
  },

  async sendMessageToClient(payload) {
    if (AI_PROXY_URL) {
      try {
        const response = await fetch(`${AI_PROXY_URL}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: payload.client.id,
            clientRole: payload.client.roleTitle,
            history: payload.history,
            counselorMessage: payload.counselorMessage,
            currentTrustLevel: payload.currentTrustLevel,
          }),
        });
        if (response.ok) {
          return await response.json();
        }
      } catch {
        // Sunucu erişilemezse demo motora güvenli dönüş yapılır.
      }
    }

    return mockAIService.generateClientReply(payload);
  },

  async generateSessionReport(payload) {
    if (AI_PROXY_URL) {
      try {
        const response = await fetch(`${AI_PROXY_URL}/evaluate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: payload.client.id,
            history: payload.history,
            durationSeconds: payload.durationSeconds,
            finalTrustLevel: payload.finalTrustLevel,
          }),
        });
        if (response.ok) {
          return await response.json();
        }
      } catch {
        // Sunucu erişilemezse demo değerlendirme motoruna güvenli dönüş yapılır.
      }
    }

    return mockAIService.evaluateSession(payload);
  },
};
