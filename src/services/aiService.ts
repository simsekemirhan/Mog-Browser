import { AISettings } from '@/types/browser';

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export async function sendAIRequest(
  settings: AISettings,
  messages: AIChatMessage[],
  pageContext?: { title: string; url: string; excerpt?: string }
): Promise<string> {
  const apiKey = settings.apiKey.trim();
  if (!apiKey) {
    return (
      'API anahtarı henüz girilmemiş. Ayarlar → AI bölümünden kendi OpenAI, Google Gemini, Anthropic Claude veya OpenRouter API anahtarınızı güvenle ekleyebilirsiniz.\n\n' +
      'Not: API anahtarınız yalnızca yerel tarayıcınızda saklanır ve izniniz olmadan hiçbir sayfa içeriği veya tarama geçmişi dışarı gönderilmez.'
    );
  }

  const systemParts = [
    'Sen MOG Browser içine entegre edilmiş profesyonel bir yapay zeka asistanısın. Tüm yanıtlarını akıcı, net ve doğru Türkçe ile ver. Yazılım geliştirme, hata analizi ve web sayfası özetleme konularında uzmansın.',
  ];

  if (settings.allowPageContext && pageContext) {
    systemParts.push(
      `Kullanıcı izniyle paylaşılan aktif sekme bilgisi:\nBaşlık: ${pageContext.title}\nURL: ${pageContext.url}${
        pageContext.excerpt ? `\nİçerik Özeti: ${pageContext.excerpt.slice(0, 2500)}` : ''
      }`
    );
  }

  const systemPrompt = systemParts.join('\n\n');
  const userMessages = messages.filter((m) => m.role !== 'system');

  try {
    if (settings.provider === 'gemini') {
      const model = settings.model || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const contents = userMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Yanıt alınamadı.';
    }

    if (settings.provider === 'claude') {
      const res = await fetch(settings.endpointUrl || 'https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: settings.model || 'claude-3-5-sonnet-latest',
          max_tokens: 1024,
          system: systemPrompt,
          messages: userMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      return data?.content?.[0]?.text || 'Yanıt alınamadı.';
    }

    // OpenAI compatible or OpenRouter
    const endpoint =
      settings.provider === 'openrouter'
        ? settings.endpointUrl || 'https://openrouter.ai/api/v1/chat/completions'
        : settings.endpointUrl || 'https://api.openai.com/v1/chat/completions';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };
    if (settings.provider === 'openrouter') {
      headers['HTTP-Referer'] = 'https://mog.software';
      headers['X-Title'] = 'MOG Browser';
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.model || (settings.provider === 'openrouter' ? 'openai/gpt-4o-mini' : 'gpt-4o-mini'),
        messages: [
          { role: 'system', content: systemPrompt },
          ...userMessages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    return data?.choices?.[0]?.message?.content || 'Yanıt alınamadı.';
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Bilinmeyen ağ hatası';
    return `AI isteği sırasında hata oluştu: ${msg}\n\nLütfen API anahtarınızı, seçili modeli ve internet bağlantınızı kontrol edin.`;
  }
}
