import React, { useState } from 'react';
import {
  AlertCircle,
  Code2,
  FileText,
  HelpCircle,
  Lock,
  Minimize2,
  Send,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AISettings, BrowserTab } from '@/types/browser';
import { AIChatMessage, sendAIRequest } from '@/services/aiService';
import mogMascotImg from '@/assets/mog-ai-mascot.png';

interface AIAssistantPanelProps {
  aiSettings: AISettings;
  activeTab: BrowserTab;
  onClose: () => void;
  onOpenAISettings: () => void;
  onUpdateAISettings: (patch: Partial<AISettings>) => void;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  aiSettings,
  activeTab,
  onClose,
  onOpenAISettings,
  onUpdateAISettings,
}) => {
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [minimized, setMinimized] = useState(false);

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || loading) return;

    const userMsg: AIChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!promptText) setInput('');
    setLoading(true);

    const reply = await sendAIRequest(
      aiSettings,
      nextHistory,
      aiSettings.allowPageContext
        ? { title: activeTab.title, url: activeTab.url }
        : undefined
    );

    const botMsg: AIChatMessage = {
      id: `msg-${Date.now() + 1}`,
      role: 'assistant',
      content: reply,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, botMsg]);
    setLoading(false);
  };

  if (minimized) {
    return (
      <div className="fixed bottom-12 right-5 z-40">
        <button
          onClick={() => setMinimized(false)}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-full mog-glass border border-[var(--mog-primary)]/50 shadow-2xl hover:scale-105 transition-transform"
        >
          <img src={mogMascotImg} alt="MOG AI" className="w-6 h-6 rounded-full object-cover" />
          <span className="text-xs font-semibold">MOG AI Asistanı</span>
          <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px]">Beta</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-[330px] shrink-0 flex flex-col mog-glass rounded-2xl overflow-hidden m-3 ml-0 border border-[var(--mog-primary)]/35 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--mog-border)] bg-black/20">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-[var(--mog-accent)]" />
          <span className="text-xs font-bold">MOG AI Asistanı</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-white/10 text-[var(--mog-text-muted)]">
            Beta
          </span>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              title="Sohbeti Temizle"
              className="p-1 rounded-lg text-[var(--mog-text-muted)] hover:text-white hover:bg-white/10"
            >
              <Trash2 size={13} />
            </button>
          )}
          <button
            onClick={onOpenAISettings}
            title="AI Sağlayıcı ve API Ayarları"
            className="p-1 rounded-lg text-[var(--mog-text-muted)] hover:text-white hover:bg-white/10"
          >
            <Settings size={13} />
          </button>
          <button
            onClick={() => setMinimized(true)}
            title="Küçült"
            className="p-1 rounded-lg text-[var(--mog-text-muted)] hover:text-white hover:bg-white/10"
          >
            <Minimize2 size={13} />
          </button>
          <button
            onClick={onClose}
            title="Kapat"
            className="p-1 rounded-lg text-[var(--mog-text-muted)] hover:text-white hover:bg-white/10"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Explicit Page Context Permission Toggle */}
      <div className="px-3.5 py-2 bg-black/15 border-b border-[var(--mog-border)] flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[var(--mog-text-muted)] truncate">
          Aktif sayfa bağlamını paylaş
        </span>
        <button
          onClick={() => onUpdateAISettings({ allowPageContext: !aiSettings.allowPageContext })}
          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
            aiSettings.allowPageContext
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-white/10 text-[var(--mog-text-muted)]'
          }`}
        >
          {aiSettings.allowPageContext ? 'İzin Verildi' : 'Kapalı'}
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto mog-scrollbar p-3.5 space-y-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center text-center pt-3">
            <img
              src={mogMascotImg}
              alt="MOG AI"
              className="w-20 h-20 rounded-2xl object-cover shadow-[0_0_28px_-4px_var(--mog-primary)] mb-3"
            />
            <h3 className="text-lg font-bold">Merhaba!</h3>
            <p className="text-xs text-[var(--mog-text-muted)] mb-4">
              Size nasıl yardımcı olabilirim?
            </p>

            <div className="w-full space-y-2">
              <button
                onClick={() =>
                  handleSend(`"${activeTab.title}" (${activeTab.url}) sayfasını Türkçe olarak özetle.`)
                }
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-[var(--mog-primary)]/15 border border-[var(--mog-border)] text-xs text-left transition-colors"
              >
                <FileText size={14} className="text-[var(--mog-accent)] shrink-0" />
                <span>Bu sayfayı özetle</span>
              </button>
              <button
                onClick={() =>
                  handleSend('Aşağıdaki kod parçasını adım adım açıkla ve olası iyileştirmeleri belirt:')
                }
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-[var(--mog-primary)]/15 border border-[var(--mog-border)] text-xs text-left transition-colors"
              >
                <Code2 size={14} className="text-[var(--mog-accent)] shrink-0" />
                <span>Kod açıklaması yap</span>
              </button>
              <button
                onClick={() =>
                  handleSend('Bir hata mesajını analiz etmem gerekiyor, çözüm adımlarını paylaşır mısın?')
                }
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-[var(--mog-primary)]/15 border border-[var(--mog-border)] text-xs text-left transition-colors"
              >
                <AlertCircle size={14} className="text-[var(--mog-accent)] shrink-0" />
                <span>Hata çözümünde yardımcı ol</span>
              </button>
              <button
                onClick={() => setInput('Teknik dokümantasyon hakkında sorum var: ')}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-[var(--mog-primary)]/15 border border-[var(--mog-border)] text-xs text-left transition-colors"
              >
                <HelpCircle size={14} className="text-[var(--mog-accent)] shrink-0" />
                <span>Soru sor</span>
              </button>
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`p-3 rounded-xl text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-6 bg-[var(--mog-primary)]/25 border border-[var(--mog-primary)]/40 text-white'
                  : 'mr-4 bg-black/30 border border-[var(--mog-border)] text-[var(--mog-text)]'
              }`}
            >
              {m.content}
            </div>
          ))
        )}

        {loading && (
          <div className="p-3 rounded-xl bg-black/25 border border-[var(--mog-border)] text-xs text-[var(--mog-text-muted)] animate-pulse">
            Yanıt hazırlanıyor...
          </div>
        )}
      </div>

      {/* Input & Privacy Footer */}
      <div className="p-3 border-t border-[var(--mog-border)] bg-black/20 space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Mesajınızı yazın..."
            className="flex-1 h-9 px-3 rounded-xl bg-black/35 border border-[var(--mog-border)] text-xs focus:outline-none focus:border-[var(--mog-primary)]"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-9 h-9 rounded-xl mog-btn-primary flex items-center justify-center shrink-0 disabled:opacity-40"
            title="Gönder"
          >
            <Send size={14} />
          </button>
        </form>
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-[var(--mog-text-muted)]">
          <Lock size={10} />
          <span>API anahtarınızla çalışır. Verileriniz güvende.</span>
        </div>
      </div>
    </div>
  );
};
