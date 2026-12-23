/**
 * Sesli Görüşme Servisi (voiceService.js)
 *
 * - Demo / GitHub Pages modunda tamamen tarayıcı içi Web Speech API kullanır
 *   (SpeechRecognition ile STT, SpeechSynthesis ile TTS).
 * - Gerçek yapay zekâ ve nöral ses (OpenAI Whisper/TTS, ElevenLabs, Google Cloud vb.)
 *   entegrasyonunda API anahtarları frontend koduna YAZILMAZ; tüm istekler
 *   VITE_AI_PROXY_URL üzerinden güvenli backend sunucusuna yönlendirilir.
 */

const AI_PROXY_URL = import.meta.env.VITE_AI_PROXY_URL || '';

let activeRecognition = null;
let activeAudioElement = null;
let activeUtterance = null;
let speakTimeoutId = null;

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function mapSpeechErrorToTurkish(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Mikrofon izni reddedildi. Tarayıcı adres çubuğundan mikrofon izni verin.';
    case 'no-speech':
      return 'Ses algılanamadı. Mikrofona biraz daha net konuşup tekrar deneyin.';
    case 'audio-capture':
      return 'Cihazınızda kullanılabilir bir mikrofon bulunamadı.';
    case 'network':
      return 'Ses tanıma servisi ağ bağlantısı gerektiriyor; internetinizi kontrol edin.';
    case 'aborted':
      return '';
    default:
      return 'Mikrofon dinlemesi sırasında bir sorun oluştu. Yazılı sohbeti kullanabilirsiniz.';
  }
}

function pickBestTurkishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const exactTr = voices.find(
    (v) => v.lang && v.lang.toLowerCase() === 'tr-tr',
  );
  if (exactTr) return exactTr;

  return (
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('tr')) || null
  );
}

// Tarayıcı ses listesini önceden ısıt
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }
}

export const voiceService = {
  isSttSupported() {
    return Boolean(getSpeechRecognitionConstructor());
  },

  isTtsSupported() {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined'
    );
  },

  isProxyVoiceEnabled() {
    return Boolean(AI_PROXY_URL);
  },

  /**
   * Öğrencinin mikrofon konuşmasını metne çevirir (Web Speech API - tr-TR).
   */
  startListening({ onInterim, onResult, onError, onEnd }) {
    const Recognition = getSpeechRecognitionConstructor();
    if (!Recognition) {
      onError?.(
        'Tarayıcınız doğrudan mikrofonla ses tanımayı desteklemiyor. Chrome veya Edge kullanabilir ya da yazılı mesaj gönderebilirsiniz.',
      );
      onEnd?.();
      return false;
    }

    this.stopListening();

    try {
      const recognition = new Recognition();
      recognition.lang = 'tr-TR';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let finalTranscript = '';
      let latestCombined = '';

      recognition.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalTranscript += `${chunk} `;
          } else {
            interimTranscript += chunk;
          }
        }

        const combinedPreview = `${finalTranscript}${interimTranscript}`.trim();
        if (combinedPreview) {
          latestCombined = combinedPreview;
          onInterim?.(combinedPreview);
        }
      };

      recognition.onerror = (event) => {
        const message = mapSpeechErrorToTurkish(event?.error);
        if (message) {
          onError?.(message);
        }
      };

      recognition.onend = () => {
        activeRecognition = null;
        const cleaned = finalTranscript.trim() || latestCombined.trim();
        if (cleaned) {
          onResult?.(cleaned);
        }
        onEnd?.();
      };

      activeRecognition = recognition;
      recognition.start();
      return true;
    } catch {
      activeRecognition = null;
      onError?.('Mikrofon başlatılamadı. Lütfen izinleri kontrol edin.');
      onEnd?.();
      return false;
    }
  },

  stopListening() {
    if (activeRecognition) {
      try {
        activeRecognition.stop();
      } catch {
        // Zaten durdurulmuş olabilir
      }
      activeRecognition = null;
    }
  },

  /**
   * Danışanın metin cevabını seslendirir.
   * Proxy sunucusu tanımlıysa (/tts) doğal ses akışı dener; değilse veya hata alırsa
   * tarayıcının Türkçe SpeechSynthesis motorunu kullanır.
   */
  async speak({ text, voiceSettings, onStart, onEnd, onError }) {
    const cleanText = (text || '').trim();
    if (!cleanText) {
      onEnd?.();
      return;
    }

    const wasBusy =
      Boolean(activeAudioElement) ||
      (this.isTtsSupported() &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending));

    this.stopSpeaking();

    // Gelecek aşamada gerçek TTS backend proxy tanımlanırsa buradan çalışır
    if (AI_PROXY_URL) {
      try {
        const response = await fetch(`${AI_PROXY_URL}/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            voiceSettings: voiceSettings || {},
          }),
        });

        if (response.ok) {
          const audioBlob = await response.blob();
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          activeAudioElement = audio;

          audio.onplay = () => onStart?.();
          audio.onended = () => {
            URL.revokeObjectURL(audioUrl);
            if (activeAudioElement === audio) activeAudioElement = null;
            onEnd?.();
          };
          audio.onerror = () => {
            URL.revokeObjectURL(audioUrl);
            if (activeAudioElement === audio) activeAudioElement = null;
            onError?.('Ses dosyası oynatılamadı.');
            onEnd?.();
          };

          await audio.play();
          return;
        }
      } catch {
        // Proxy erişilemezse tarayıcı TTS'ine güvenli geçiş yapılır
      }
    }

    if (!this.isTtsSupported()) {
      onError?.('Tarayıcınız sesli okumayı desteklemiyor.');
      onEnd?.();
      return;
    }

    const startUtterance = () => {
      try {
        const utterance = new window.SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'tr-TR';
        utterance.pitch = voiceSettings?.pitch ?? 1.0;
        utterance.rate = voiceSettings?.rate ?? 0.98;
        utterance.volume = 1.0;

        const turkishVoice = pickBestTurkishVoice();
        if (turkishVoice) {
          utterance.voice = turkishVoice;
        }

        // Referansı canlı tutarak Chrome GC kaynaklı yarıda kesilmeyi önle
        activeUtterance = utterance;

        utterance.onstart = () => onStart?.();
        utterance.onend = () => {
          if (activeUtterance === utterance) activeUtterance = null;
          onEnd?.();
        };
        utterance.onerror = () => {
          if (activeUtterance === utterance) activeUtterance = null;
          onEnd?.();
        };

        onStart?.();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        activeUtterance = null;
        onError?.('Seslendirme başlatılamadı.');
        onEnd?.();
      }
    };

    if (wasBusy) {
      speakTimeoutId = setTimeout(startUtterance, 60);
    } else {
      startUtterance();
    }
  },

  stopSpeaking() {
    if (speakTimeoutId) {
      clearTimeout(speakTimeoutId);
      speakTimeoutId = null;
    }

    if (activeAudioElement) {
      try {
        activeAudioElement.pause();
        activeAudioElement.currentTime = 0;
      } catch {
        // Yoksay
      }
      activeAudioElement = null;
    }

    activeUtterance = null;

    if (this.isTtsSupported()) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Yoksay
      }
    }
  },

  /**
   * İleride MediaRecorder ile alınan ses kaydını güvenli backend proxy üzerinden
   * Whisper / Google STT gibi modellere göndermek için hazır yardımcı fonksiyon.
   */
  async transcribeAudioViaProxy(audioBlob) {
    if (!AI_PROXY_URL) {
      throw new Error('Backend ses proxy adresi (VITE_AI_PROXY_URL) tanımlı değil.');
    }

    const formData = new FormData();
    formData.append('audio', audioBlob, 'speech.webm');
    formData.append('language', 'tr');

    const response = await fetch(`${AI_PROXY_URL}/stt`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Ses metne dönüştürülemedi.');
    }

    return response.json();
  },
};
