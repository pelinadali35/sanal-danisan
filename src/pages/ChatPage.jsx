import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  HeartHandshake,
  Lightbulb,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ClientAvatar from '../components/ClientAvatar';
import { getClientById } from '../data/clientsData';
import { aiService } from '../services/aiService';
import { storageService } from '../services/storageService';
import { voiceService } from '../services/voiceService';

function formatTimestamp(isoString) {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

function formatDuration(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function ChatPage({ student, onSaveReport }) {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const client = getClientById(clientId);

  const [messages, setMessages] = useState([]);
  const [trustLevel, setTrustLevel] = useState(45);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [warningNotice, setWarningNotice] = useState('');

  // Sesli görüşme durumları
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(() =>
    voiceService.isTtsSupported(),
  );
  const [autoSendVoice, setAutoSendVoice] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [speakingMessageId, setSpeakingMessageId] = useState(null);

  const messagesEndRef = useRef(null);
  const sendMessageRef = useRef(null);
  const autoSendVoiceRef = useRef(autoSendVoice);
  const autoSpeakRef = useRef(autoSpeakEnabled);

  useEffect(() => {
    autoSendVoiceRef.current = autoSendVoice;
  }, [autoSendVoice]);

  useEffect(() => {
    autoSpeakRef.current = autoSpeakEnabled;
  }, [autoSpeakEnabled]);

  useEffect(() => {
    return () => {
      voiceService.stopListening();
      voiceService.stopSpeaking();
    };
  }, []);

  // İlk açılışta LocalStorage'daki aktif sohbeti yükle veya açılış mesajıyla başlat
  useEffect(() => {
    voiceService.stopListening();
    voiceService.stopSpeaking();
    setIsListening(false);
    setLiveTranscript('');
    setSpeakingMessageId(null);

    const saved = storageService.getActiveChat(client.id);
    if (saved && Array.isArray(saved.messages) && saved.messages.length > 0) {
      setMessages(saved.messages);
      setTrustLevel(saved.trustLevel ?? 45);
      setElapsedSeconds(saved.elapsedSeconds ?? 0);
    } else {
      const opening = {
        id: `opening_${client.id}_${Date.now()}`,
        sender: 'client',
        text: client.openingMessage,
        emotionTag: client.openingEmotion,
        timestamp: new Date().toISOString(),
      };
      setMessages([opening]);
      setTrustLevel(45);
      setElapsedSeconds(0);
    }
    setWarningNotice('');
  }, [client.id, client.openingEmotion, client.openingMessage]);

  // Süre sayacı
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [client.id]);

  // Aktif sohbeti LocalStorage'a kaydet (sayfa yenilenirse kaybolmasın)
  useEffect(() => {
    if (messages.length === 0) return;
    storageService.saveActiveChat(client.id, {
      messages,
      trustLevel,
      elapsedSeconds,
    });
  }, [client.id, messages, trustLevel, elapsedSeconds]);

  // Yeni mesajlarda sohbeti aşağı kaydır
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const counselorTurnCount = messages.filter((m) => m.sender === 'counselor').length;

  function stopClientSpeech() {
    voiceService.stopSpeaking();
    setSpeakingMessageId(null);
  }

  function speakClientMessage(message) {
    if (!message || !message.text) return;
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    }
    voiceService.speak({
      text: message.text,
      voiceSettings: client.voiceSettings,
      onStart: () => setSpeakingMessageId(message.id),
      onEnd: () =>
        setSpeakingMessageId((current) => (current === message.id ? null : current)),
      onError: (errMsg) => {
        setSpeakingMessageId(null);
        if (errMsg) setWarningNotice(errMsg);
      },
    });
  }

  function toggleAutoSpeak() {
    setAutoSpeakEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopClientSpeech();
      }
      return next;
    });
  }

  function handleToggleMicrophone() {
    if (isEvaluating || isTyping) return;
    setWarningNotice('');

    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      return;
    }

    stopClientSpeech();
    setLiveTranscript('');

    const started = voiceService.startListening({
      onInterim: (previewText) => {
        setLiveTranscript(previewText);
      },
      onResult: (finalText) => {
        setLiveTranscript('');
        if (autoSendVoiceRef.current) {
          sendMessageRef.current?.(finalText);
        } else {
          setInputText((prev) => (prev.trim() ? `${prev.trim()} ${finalText}` : finalText));
        }
      },
      onError: (errMsg) => {
        setWarningNotice(errMsg);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });

    if (started) {
      setIsListening(true);
    }
  }

  async function handleSendMessage(presetText) {
    const raw = typeof presetText === 'string' ? presetText : inputText;
    const text = raw.trim();
    if (!text || isTyping || isEvaluating) return;

    setWarningNotice('');
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      setLiveTranscript('');
    }
    stopClientSpeech();

    if (typeof presetText !== 'string') {
      setInputText('');
    }

    const counselorMsg = {
      id: `counselor_${Date.now()}`,
      sender: 'counselor',
      text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, counselorMsg];
    setMessages(nextHistory);
    setIsTyping(true);

    const reply = await aiService.sendMessageToClient({
      client,
      history: nextHistory,
      counselorMessage: text,
      currentTrustLevel: trustLevel,
    });

    const clientMsg = {
      id: `client_${Date.now()}`,
      sender: 'client',
      text: reply.text,
      emotionTag: reply.emotionTag,
      timestamp: new Date().toISOString(),
    };

    setTrustLevel(reply.updatedTrustLevel);
    setMessages((prev) => [...prev, clientMsg]);
    setIsTyping(false);

    if (autoSpeakRef.current) {
      speakClientMessage(clientMsg);
    }
  }

  useEffect(() => {
    sendMessageRef.current = handleSendMessage;
  });

  function handleResetConversation() {
    voiceService.stopListening();
    stopClientSpeech();
    setIsListening(false);
    setLiveTranscript('');
    storageService.clearActiveChat(client.id);
    const opening = {
      id: `opening_${client.id}_${Date.now()}`,
      sender: 'client',
      text: client.openingMessage,
      emotionTag: client.openingEmotion,
      timestamp: new Date().toISOString(),
    };
    setMessages([opening]);
    setTrustLevel(45);
    setElapsedSeconds(0);
    setWarningNotice('');
  }

  async function handleFinishSession() {
    if (isEvaluating || isTyping) return;
    if (counselorTurnCount < 1) {
      setWarningNotice(
        'Değerlendirme raporu oluşturabilmek için danışana en az 1 yanıt göndermelisiniz.',
      );
      return;
    }

    voiceService.stopListening();
    stopClientSpeech();
    setIsListening(false);
    setIsEvaluating(true);
    const report = await aiService.generateSessionReport({
      client,
      history: messages,
      student,
      durationSeconds: elapsedSeconds,
      finalTrustLevel: trustLevel,
    });

    storageService.clearActiveChat(client.id);
    onSaveReport(report);
    setIsEvaluating(false);
    navigate(`/rapor/${report.id}`);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }

  return (
    <div className="chat-layout">
      {/* Üst Danışan Başlığı */}
      <header className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate('/danisanlar')}
            title="Danışan Seçimine Dön"
          >
            <ArrowLeft size={16} />
          </button>

          <ClientAvatar client={client} size={44} />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{client.name}</h1>
              <span
                className="badge"
                style={{
                  backgroundColor: client.avatarBg,
                  color: client.avatarColor,
                }}
              >
                {client.roleTitle}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#6E6280', marginTop: 2 }}>
              Danışman: {student.fullName} • {client.difficulty}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={toggleAutoSpeak}
            title={autoSpeakEnabled ? 'Otomatik Sesli Yanıt Açık' : 'Otomatik Sesli Yanıt Kapalı'}
          >
            {autoSpeakEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>{autoSpeakEnabled ? 'Ses Açık' : 'Ses Kapalı'}</span>
          </button>

          {speakingMessageId && (
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={stopClientSpeech}
              title="Sesli Okumayı Durdur"
            >
              <Square size={13} />
              <span>Durdur</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowTips((prev) => !prev)}
            title="Danışman İpuçları"
          >
            <Lightbulb size={15} />
            <span>{showTips ? 'İpucunu Gizle' : 'İpucu'}</span>
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleResetConversation}
            title="Görüşmeyi Sıfırla"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleFinishSession}
            disabled={isEvaluating}
          >
            <CheckCircle size={15} />
            <span>{isEvaluating ? 'Rapor Hazırlanıyor...' : 'Görüşmeyi Bitir'}</span>
          </button>
        </div>
      </header>

      {/* Terapötik Güven ve Süre Çubuğu */}
      <div className="chat-subbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          <HeartHandshake size={16} color="#7652A8" />
          <span style={{ fontWeight: 700, color: '#5A3B86' }}>
            Tahmini Güven İlişkisi: %{trustLevel}
          </span>
          <div className="trust-bar-track">
            <div className="trust-bar-fill" style={{ width: `${trustLevel}%` }} />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: '#5A3B86',
            fontWeight: 700,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Clock size={14} />
            {formatDuration(elapsedSeconds)}
          </span>
          <span>{counselorTurnCount} yanıt</span>
        </div>
      </div>

      {/* İsteğe Bağlı Danışman İpucu Paneli */}
      {showTips && (
        <div
          style={{
            padding: '12px 18px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E5DCF2',
            fontSize: '0.82rem',
          }}
        >
          <div style={{ fontWeight: 800, color: '#7652A8', marginBottom: 6 }}>
            {client.roleTitle} İçin Görüşme İpuçları
          </div>
          <ul style={{ paddingLeft: 18, color: '#6E6280', lineHeight: 1.5 }}>
            {client.counselorTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {warningNotice && (
        <div
          style={{
            padding: '10px 18px',
            backgroundColor: '#FFF5E8',
            borderBottom: '1px solid #F3D9B1',
            color: '#A15E14',
            fontSize: '0.83rem',
            fontWeight: 600,
          }}
        >
          {warningNotice}
        </div>
      )}

      {/* Sohbet Mesaj Alanı */}
      <div className="chat-messages">
        {messages.map((msg) => {
          const isCounselor = msg.sender === 'counselor';
          return (
            <div
              key={msg.id}
              className={`bubble-row ${isCounselor ? 'counselor' : 'client'}`}
            >
              <div className="bubble-meta">
                <span>
                  {isCounselor ? `${student.fullName} (Danışman)` : `${client.name} (Danışan)`}
                </span>
                {!isCounselor && msg.emotionTag && (
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 999,
                      backgroundColor: client.avatarBg,
                      color: client.avatarColor,
                      fontWeight: 700,
                    }}
                  >
                    {msg.emotionTag}
                  </span>
                )}
                <span>• {formatTimestamp(msg.timestamp)}</span>
              </div>

              <div className="bubble">{msg.text}</div>

              {!isCounselor && (
                <div className="bubble-audio-actions">
                  {speakingMessageId === msg.id ? (
                    <button
                      type="button"
                      className="bubble-audio-btn active"
                      onClick={stopClientSpeech}
                    >
                      <Square size={12} />
                      <span>Durdur</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="bubble-audio-btn"
                      onClick={() => speakClientMessage(msg)}
                    >
                      <Volume2 size={13} />
                      <span>Dinle</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="bubble-row client">
            <div className="bubble-meta">
              <span>{client.name} yazıyor...</span>
            </div>
            <div className="bubble" style={{ color: '#6E6280', fontStyle: 'italic' }}>
              Danışan yanıtını düşünüyor...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* İlk Turlarda Yardımcı Örnek Mesaj Çipleri */}
      {counselorTurnCount < 2 && !isTyping && (
        <div className="quick-chips" aria-label="Örnek danışman yanıtları">
          {client.quickSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="chip-btn"
              onClick={() => handleSendMessage(suggestion)}
              title={suggestion}
            >
              <Sparkles size={12} style={{ marginRight: 5, verticalAlign: 'middle' }} />
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Mikrofon Dinleme veya Sesli Mod Çubuğu */}
      {isListening && (
        <div className="voice-status-bar" role="status" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
            <span className="voice-pulse-dot" />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#5A3B86' }}>
                Mikrofon açık — konuşabilirsiniz
              </div>
              {liveTranscript && (
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: '#30283B',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  “{liveTranscript}”
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={handleToggleMicrophone}
          >
            <Square size={12} />
            <span>Durdur</span>
          </button>
        </div>
      )}

      {/* Mesaj Yazma ve Mikrofonla Konuşma Alanı */}
      <div className="chat-input-bar">
        <textarea
          className="chat-textarea"
          rows={1}
          placeholder="Yanıtınızı yazın veya mikrofona tıklayıp konuşun..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isTyping || isEvaluating}
        />

        <button
          type="button"
          className={`btn btn-mic ${isListening ? 'listening' : ''}`}
          onClick={handleToggleMicrophone}
          disabled={isTyping || isEvaluating}
          title={isListening ? 'Mikrofonu Durdur' : 'Mikrofonla Konuş'}
          aria-label={isListening ? 'Mikrofonu Durdur' : 'Mikrofonla Konuş'}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || isTyping || isEvaluating}
          aria-label="Mesaj Gönder"
          style={{ height: 46, padding: '0 16px', flexShrink: 0 }}
        >
          <Send size={18} />
          <span className="send-btn-label">Gönder</span>
        </button>
      </div>

      <div className="voice-footer-hint">
        <label className="voice-checkbox-label">
          <input
            type="checkbox"
            checked={autoSendVoice}
            onChange={(e) => setAutoSendVoice(e.target.checked)}
          />
          <span>Konuşmam bitince mesajı otomatik gönder</span>
        </label>
        {client.voiceSettings?.toneLabel && (
          <span style={{ color: '#6E6280' }}>{client.voiceSettings.toneLabel}</span>
        )}
      </div>
    </div>
  );
}
