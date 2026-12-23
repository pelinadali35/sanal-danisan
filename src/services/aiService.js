import { mockAIService } from './mockAIService';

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
        const response = await fetch(AI_PROXY_URL + '/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: payload.client.id,
            clientRole: payload.client.roleTitle,
            clientName: payload.client.name,
            clientAge: payload.client.age,
            clientDescription: payload.client.shortDescription,
            clientStory: payload.client.scenarioSummary,
            clientEmotion: payload.client.openingEmotion,
            clientDifficulty: payload.client.difficulty,
            history: payload.history,
            counselorMessage: payload.counselorMessage,
            currentTrustLevel: payload.currentTrustLevel
          })
        });

        if (response.ok) {
          return await response.json();
        }
      } catch {
        // Demo moduna donus
      }
    }

    return mockAIService.generateClientReply(payload);
  },

  async generateSessionReport(payload) {
    if (AI_PROXY_URL) {
      try {
        const response = await fetch(AI_PROXY_URL + '/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: payload.client.id,
            history: payload.history,
            durationSeconds: payload.durationSeconds,
            finalTrustLevel: payload.finalTrustLevel
          })
        });

        if (response.ok) {
          return await response.json();
        }
      } catch {
        // Demo raporuna donus
      }
    }

    return mockAIService.evaluateSession(payload);
  }
};