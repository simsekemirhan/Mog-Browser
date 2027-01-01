import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { marked } from 'marked';
import {
  Check,
  Code2,
  Copy,
  Download,
  Play,
  RefreshCw,
  Search,
  Terminal,
  Trash2,
} from 'lucide-react';

interface DeveloperCenterProps {
  initialToolId?: string;
  onNotify: (msg: string) => void;
  onOpenChromiumDevTools: () => void;
}

interface ToolMeta {
  id: string;
  name: string;
  category: 'Veri ve Kod' | 'Biçimlendiriciler' | 'Üreticiler' | 'Ağ ve Güvenlik';
  description: string;
}

const DEV_TOOLS: ToolMeta[] = [
  { id: 'json-formatter', name: 'JSON Biçimlendirici', category: 'Veri ve Kod', description: 'JSON verilerini girintili, okunabilir veya sıkıştırılmış hale getirin.' },
  { id: 'json-validator', name: 'JSON Doğrulayıcı', category: 'Veri ve Kod', description: 'JSON sözdizimi hatalarını satır/sütun düzeyinde kontrol edin.' },
  { id: 'jwt-decoder', name: 'JWT Çözücü', category: 'Veri ve Kod', description: 'JWT başlık, yük (payload) ve son kullanma tarihini çözümleyin.' },
  { id: 'base64', name: 'Base64 Dönüştürücü', category: 'Veri ve Kod', description: 'UTF-8 uyumlu metinleri Base64 biçimine kodlayın veya çözün.' },
  { id: 'url-codec', name: 'URL Kodlayıcı ve Çözücü', category: 'Veri ve Kod', description: 'URL parametrelerini güvenli şekilde encode/decode edin.' },
  { id: 'regex-tester', name: 'Regex Test Aracı', category: 'Veri ve Kod', description: 'Düzenli ifadeleri canlı eşleşme vurgulamasıyla test edin.' },
  { id: 'html-formatter', name: 'HTML Biçimlendirici', category: 'Biçimlendiriciler', description: 'HTML etiketlerini düzenli hiyerarşiyle biçimlendirin.' },
  { id: 'css-formatter', name: 'CSS Biçimlendirici', category: 'Biçimlendiriciler', description: 'CSS kurallarını temiz ve tutarlı biçimde düzenleyin.' },
  { id: 'js-formatter', name: 'JavaScript Biçimlendirici', category: 'Biçimlendiriciler', description: 'JavaScript/TypeScript kodlarını okunabilir hale getirin.' },
  { id: 'sql-formatter', name: 'SQL Biçimlendirici', category: 'Biçimlendiriciler', description: 'SQL sorgularındaki anahtar kelimeleri ve blokları hizalayın.' },
  { id: 'markdown', name: 'Markdown Düzenleyici', category: 'Biçimlendiriciler', description: 'Markdown yazın ve canlı HTML önizlemesini anında görün.' },
  { id: 'color-converter', name: 'Renk Dönüştürücü', category: 'Üreticiler', description: 'HEX, RGB ve HSL renk kodları arasında anında dönüşüm yapın.' },
  { id: 'uuid', name: 'UUID Oluşturucu', category: 'Üreticiler', description: 'Kriptografik rastgele UUID v4 kimlikleri toplu üretin.' },
  { id: 'qr-generator', name: 'QR Kod Oluşturucu', category: 'Üreticiler', description: 'URL veya metinler için yüksek çözünürlüklü QR kod üretin.' },
  { id: 'timestamp', name: 'Zaman Damgası Dönüştürücü', category: 'Üreticiler', description: 'Unix zaman damgası ile tarih/saat arasında dönüşüm yapın.' },
  { id: 'hash', name: 'Hash Oluşturucu', category: 'Üreticiler', description: 'Web Crypto API ile SHA-1, SHA-256, SHA-384 ve SHA-512 özetleri üretin.' },
  { id: 'api-tester', name: 'API İstek Test Aracı', category: 'Ağ ve Güvenlik', description: 'HTTP GET/POST/PUT/DELETE istekleri gönderin ve yanıtı inceleyin.' },
  { id: 'webhook-tester', name: 'Webhook Test Aracı', category: 'Ağ ve Güvenlik', description: 'JSON webhook yükü oluşturup hedef uç noktaya test isteği yollayın.' },
  { id: 'http-headers', name: 'HTTP Başlık İnceleyici', category: 'Ağ ve Güvenlik', description: 'Hedef URL yanıt başlıklarını ve güvenlik politikalarını inceleyin.' },
  { id: 'dns-lookup', name: 'DNS Sorgulama', category: 'Ağ ve Güvenlik', description: 'DNS-over-HTTPS üzerinden gerçek A, AAAA, MX, TXT, NS kayıtlarını sorgulayın.' },
  { id: 'ssl-inspector', name: 'SSL Sertifika İnceleyici', category: 'Ağ ve Güvenlik', description: 'Alan adının HTTPS bağlantı ve TLS güvenlik durumunu denetleyin.' },
  { id: 'robots-viewer', name: 'Robots.txt Görüntüleyici', category: 'Ağ ve Güvenlik', description: 'Web sitelerinin robots.txt kurallarını çekip analiz edin.' },
  { id: 'sitemap-viewer', name: 'Sitemap Görüntüleyici', category: 'Ağ ve Güvenlik', description: 'XML site haritasındaki URL listesini çıkarıp görüntüleyin.' },
];

function formatHtmlCode(html: string): string {
  const tokens = html.replace(/>\s+</g, '><').replace(/</g, '\n<').trim().split('\n');
  let indent = 0;
  return tokens
    .map((line) => {
      const trimmed = line.trim();
      if (/^<\/\w/.test(trimmed)) indent = Math.max(0, indent - 1);
      const pad = '  '.repeat(indent);
      if (/^<\w[^>]*[^/]>$/.test(trimmed) && !/<\/[^>]+>$/.test(trimmed)) indent++;
      return `${pad}${trimmed}`;
    })
    .join('\n');
}

function formatCssCode(css: string): string {
  return css
    .replace(/\s*{\s*/g, ' {\n  ')
    .replace(/;\s*/g, ';\n  ')
    .replace(/\s*}\s*/g, '\n}\n\n')
    .replace(/  \n}/g, '}')
    .trim();
}

function formatJsCode(js: string): string {
  const clean = js.replace(/;\s*/g, ';\n').replace(/\{\s*/g, '{\n').replace(/\}\s*/g, '\n}\n');
  let indent = 0;
  return clean
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith('}')) indent = Math.max(0, indent - 1);
      const out = '  '.repeat(indent) + line;
      if (line.endsWith('{')) indent++;
      return out;
    })
    .join('\n');
}

function formatSqlCode(sql: string): string {
  const keywords = ['SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM'];
  let res = sql.replace(/\s+/g, ' ').trim();
  for (const kw of keywords) {
    const rx = new RegExp(`\\b${kw}\\b`, 'gi');
    res = res.replace(rx, `\n${kw}`);
  }
  return res.trim();
}

export const DeveloperCenter: React.FC<DeveloperCenterProps> = ({
  initialToolId,
  onNotify,
  onOpenChromiumDevTools,
}) => {
  const [activeToolId, setActiveToolId] = useState(initialToolId || 'json-formatter');
  const [toolSearch, setToolSearch] = useState('');
  const [inputA, setInputA] = useState('{"proje":"MOG Browser","surum":"2.0.0","ozellikler":["Chromium","SQLite","Türkçe Arayüz"]}');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  // Tool-specific states
  const [regexPattern, setRegexPattern] = useState('([A-Z]+\\w+)');
  const [regexFlags, setRegexFlags] = useState('g');
  const [colorHex, setColorHex] = useState('#8b5cf6');
  const [uuidCount, setUuidCount] = useState(5);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [unixInput, setUnixInput] = useState(String(Math.floor(Date.now() / 1000)));
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [apiMethod, setApiMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'>('GET');
  const [apiUrl, setApiUrl] = useState('https://jsonplaceholder.typicode.com/todos/1');
  const [apiHeaders, setApiHeaders] = useState('{\n  "Content-Type": "application/json"\n}');
  const [apiBody, setApiBody] = useState('{\n  "baslik": "MOG Test"\n}');
  const [apiLoading, setApiLoading] = useState(false);
  const [dnsType, setDnsType] = useState<'A' | 'AAAA' | 'MX' | 'TXT' | 'NS'>('A');
  const [targetDomain, setTargetDomain] = useState('https://example.com');

  useEffect(() => {
    if (initialToolId) setActiveToolId(initialToolId);
  }, [initialToolId]);

  const activeTool = DEV_TOOLS.find((t) => t.id === activeToolId) || DEV_TOOLS[0];

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    onNotify('Panoya kopyalandı');
    setTimeout(() => setCopied(false), 1500);
  };

  const exportText = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`${filename} dışa aktarıldı`);
  };

  // Auto-generate QR when qr-generator active
  useEffect(() => {
    if (activeToolId !== 'qr-generator') return;
    QRCode.toDataURL(inputA || 'https://mog.software', {
      width: 240,
      margin: 2,
      color: { dark: '#1e1044', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [activeToolId, inputA]);

  // Auto-hash when hash tool active
  useEffect(() => {
    if (activeToolId !== 'hash') return;
    const compute = async () => {
      const enc = new TextEncoder().encode(inputA || '');
      const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
      const res: Record<string, string> = {};
      for (const algo of algos) {
        const buf = await crypto.subtle.digest(algo, enc);
        res[algo] = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
      setHashes(res);
    };
    compute();
  }, [activeToolId, inputA]);

  const loadSample = () => {
    switch (activeToolId) {
      case 'json-formatter':
      case 'json-validator':
        setInputA('{"uygulama":"MOG Browser","gelistirici":"MOG Software","aktif":true,"araclar":[1,2,3]}');
        break;
      case 'jwt-decoder':
        setInputA(
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ik1PRyBLdWxsYW7EsWPEsXPEsSIsImlhdCI6MTc2NzIyMDAwMCwiZXhwIjoxODk5OTk5OTk5fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
        );
        break;
      case 'base64':
        setInputA('Merhaba MOG Browser! Türkçe karakter desteği: ğüşiöç');
        break;
      case 'url-codec':
        setInputA('https://mog.software/ara?q=türkçe tarayıcı&tema=mor');
        break;
      case 'regex-tester':
        setRegexPattern('\\b[A-ZÇĞİÖŞÜ][a-zçğıöşü]+');
        setInputA('MOG Browser ile Profesyonel Yazılım Geliştirme Deneyimi');
        break;
      case 'html-formatter':
        setInputA('<div class="kart"><h1>MOG Browser</h1><p>Hızlı ve güvenli masaüstü tarayıcı.</p></div>');
        break;
      case 'css-formatter':
        setInputA('.mog-buton{background:#8b5cf6;color:#fff;border-radius:12px;padding:8px 16px;}');
        break;
      case 'js-formatter':
        setInputA('function selamla(ad){const mesaj="Merhaba "+ad;console.log(mesaj);return mesaj;}');
        break;
      case 'sql-formatter':
        setInputA('SELECT id, ad, eposta FROM kullanicilar WHERE aktif = 1 ORDER BY olusturma_tarihi DESC LIMIT 20;');
        break;
      case 'markdown':
        setInputA('# MOG Browser\n\n**MOG Software** tarafından geliştirilen yeni nesil tarayıcı.\n\n- Hızlı Chromium Motoru\n- 23 Geliştirici Aracı\n- Tam Türkçe Arayüz\n\n```ts\nconst tarayici = "MOG Browser";\n```');
        break;
      default:
        setInputA('MOG Browser Developer Center Örnek Verisi');
    }
  };

  const runNetworkFetch = async (mode: 'api' | 'webhook' | 'headers' | 'dns' | 'ssl' | 'robots' | 'sitemap') => {
    setApiLoading(true);
    setOutput('İstek gönderiliyor...');
    const t0 = performance.now();
    try {
      if (mode === 'dns') {
        const cleanHost = targetDomain.replace(/^https?:\/\//, '').split('/')[0];
        const res = await fetch(
          `https://dns.google/resolve?name=${encodeURIComponent(cleanHost)}&type=${dnsType}`
        );
        const data = await res.json();
        setOutput(JSON.stringify(data, null, 2));
      } else if (mode === 'robots') {
        const base = targetDomain.startsWith('http') ? targetDomain : `https://${targetDomain}`;
        const url = new URL('/robots.txt', base).toString();
        const res = await fetch(url);
        const txt = await res.text();
        setOutput(`Durum: HTTP ${res.status}\nURL: ${url}\n\n${txt}`);
      } else if (mode === 'sitemap') {
        const base = targetDomain.startsWith('http') ? targetDomain : `https://${targetDomain}`;
        const url = new URL('/sitemap.xml', base).toString();
        const res = await fetch(url);
        const xml = await res.text();
        const locs = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
        setOutput(
          `Durum: HTTP ${res.status}\nBulunan URL Sayısı: ${locs.length}\n\n${
            locs.length ? locs.join('\n') : xml.slice(0, 3000)
          }`
        );
      } else if (mode === 'ssl') {
        const url = targetDomain.startsWith('http') ? targetDomain : `https://${targetDomain}`;
        const parsed = new URL(url);
        const res = await fetch(url, { method: 'HEAD' });
        const elapsed = Math.round(performance.now() - t0);
        setOutput(
          JSON.stringify(
            {
              alanAdi: parsed.hostname,
              protokol: parsed.protocol.replace(':', '').toUpperCase(),
              guvenliBaglanti: parsed.protocol === 'https:',
              httpDurum: res.status,
              yanitSuresiMs: elapsed,
              hsts: res.headers.get('strict-transport-security') || 'Belirtilmemiş',
              sunucu: res.headers.get('server') || 'Gizli',
            },
            null,
            2
          )
        );
      } else {
        const target = mode === 'headers' ? targetDomain : apiUrl;
        const headersObj = mode === 'api' || mode === 'webhook' ? JSON.parse(apiHeaders || '{}') : {};
        const method = mode === 'webhook' ? 'POST' : mode === 'headers' ? 'HEAD' : apiMethod;
        const res = await fetch(target, {
          method,
          headers: headersObj,
          body: method !== 'GET' && method !== 'HEAD' ? apiBody : undefined,
        });
        const elapsed = Math.round(performance.now() - t0);
        const headerEntries: Record<string, string> = {};
        res.headers.forEach((v, k) => {
          headerEntries[k] = v;
        });
        const text = mode === 'headers' ? '' : await res.text();
        setOutput(
          `Durum: ${res.status} ${res.statusText} · Süre: ${elapsed} ms\n\n--- Yanıt Başlıkları ---\n${JSON.stringify(
            headerEntries,
            null,
            2
          )}${text ? `\n\n--- Yanıt Gövdesi ---\n${text}` : ''}`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ağ hatası';
      setOutput(
        `İstek tamamlanamadı: ${msg}\n\nAçıklama: Hedef sunucu CORS politikası nedeniyle tarayıcı içi isteği engellemiş olabilir. Electron masaüstü penceresinde veya CORS destekli uç noktalarda doğrudan çalışır.`
      );
    } finally {
      setApiLoading(false);
    }
  };

  // Color conversions
  const colorDetails = useMemo(() => {
    const clean = colorHex.replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    const r = parseInt(full.slice(0, 2), 16) || 0;
    const g = parseInt(full.slice(2, 4), 16) || 0;
    const b = parseInt(full.slice(4, 6), 16) || 0;
    const rN = r / 255, gN = g / 255, bN = b / 255;
    const max = Math.max(rN, gN, bN), min = Math.min(rN, gN, bN);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === rN ? (gN - bN) / d + (gN < bN ? 6 : 0) : max === gN ? (bN - rN) / d + 2 : (rN - gN) / d + 4;
      h /= 6;
    }
    return {
      hex: `#${full.toUpperCase()}`,
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
    };
  }, [colorHex]);

  // Regex matches
  const regexMatches = useMemo(() => {
    if (activeToolId !== 'regex-tester' || !regexPattern) return [];
    try {
      const rx = new RegExp(regexPattern, regexFlags.includes('g') ? regexFlags : `${regexFlags}g`);
      return Array.from(inputA.matchAll(rx)).map((m) => ({
        match: m[0],
        index: m.index ?? 0,
      }));
    } catch {
      return [];
    }
  }, [activeToolId, regexPattern, regexFlags, inputA]);

  const filteredTools = DEV_TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(toolSearch.toLowerCase()) ||
      t.category.toLowerCase().includes(toolSearch.toLowerCase())
  );

  const categories = Array.from(new Set(filteredTools.map((t) => t.category)));

  return (
    <div className="flex-1 h-full flex overflow-hidden bg-[var(--mog-bg)]">
      {/* Left Tool Directory */}
      <div className="w-72 shrink-0 border-r border-[var(--mog-border)] bg-[var(--mog-surface)]/70 flex flex-col p-3 gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 size={18} className="text-[var(--mog-primary)]" />
            <span className="font-bold text-sm">Developer Center</span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--mog-primary)]/20 text-[var(--mog-accent)]">
            23 Araç
          </span>
        </div>

        <button
          onClick={onOpenChromiumDevTools}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
        >
          <Terminal size={14} /> Chromium DevTools'u Aç
        </button>

        <div className="relative">
          <Search size={13} className="absolute left-3 top-2.5 text-[var(--mog-text-muted)]" />
          <input
            type="text"
            value={toolSearch}
            onChange={(e) => setToolSearch(e.target.value)}
            placeholder="Araçlarda ara..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/25 border border-[var(--mog-border)] text-xs focus:outline-none focus:border-[var(--mog-primary)]"
          />
        </div>

        <div className="flex-1 overflow-y-auto mog-scrollbar space-y-4 pr-1">
          {categories.map((cat) => (
            <div key={cat} className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--mog-text-muted)] px-2">
                {cat}
              </div>
              {filteredTools
                .filter((t) => t.category === cat)
                .map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => {
                      setActiveToolId(tool.id);
                      setOutput('');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all ${
                      tool.id === activeToolId
                        ? 'bg-[var(--mog-primary)]/20 text-white border border-[var(--mog-primary)]/50 font-semibold'
                        : 'text-[var(--mog-text-muted)] hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {tool.name}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Tool Workspace */}
      <div className="flex-1 flex flex-col overflow-y-auto mog-scrollbar p-6 gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--mog-border)]">
          <div>
            <h2 className="text-lg font-bold">{activeTool.name}</h2>
            <p className="text-xs text-[var(--mog-text-muted)]">{activeTool.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadSample}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium"
            >
              Örnek Yükle
            </button>
            <button
              onClick={() => {
                setInputA('');
                setOutput('');
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/20 text-xs font-medium"
            >
              <Trash2 size={13} /> Temizle
            </button>
            <button
              onClick={() => copyText(output || inputA)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium"
            >
              {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              Kopyala
            </button>
            <button
              onClick={() => exportText(`${activeTool.id}.txt`, output || inputA)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl mog-btn-primary text-xs font-semibold"
            >
              <Download size={13} /> Dışa Aktar
            </button>
          </div>
        </div>

        {/* Dynamic Tool UI */}
        {(activeToolId === 'json-formatter' || activeToolId === 'json-validator') && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Girdi JSON</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      try {
                        setOutput(JSON.stringify(JSON.parse(inputA), null, 2));
                      } catch (e) {
                        setOutput(`Geçersiz JSON: ${(e as Error).message}`);
                      }
                    }}
                    className="px-3 py-1 rounded-lg mog-btn-primary text-xs font-semibold"
                  >
                    {activeToolId === 'json-validator' ? 'Doğrula' : 'Biçimlendir'}
                  </button>
                  {activeToolId === 'json-formatter' && (
                    <button
                      onClick={() => {
                        try {
                          setOutput(JSON.stringify(JSON.parse(inputA)));
                        } catch (e) {
                          setOutput(`Geçersiz JSON: ${(e as Error).message}`);
                        }
                      }}
                      className="px-3 py-1 rounded-lg bg-white/10 text-xs"
                    >
                      Sıkıştır (Minify)
                    </button>
                  )}
                </div>
              </div>
              <textarea
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                className="flex-1 min-h-[340px] p-3.5 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs focus:outline-none focus:border-[var(--mog-primary)]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold">Sonuç</span>
              <textarea
                readOnly
                value={output}
                placeholder="Sonuç burada görüntülenecek..."
                className="flex-1 min-h-[340px] p-3.5 rounded-2xl bg-black/20 border border-[var(--mog-border)] font-mono-code text-xs focus:outline-none"
              />
            </div>
          </div>
        )}

        {activeToolId === 'jwt-decoder' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <textarea
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                placeholder="JWT Token yapıştırın (header.payload.signature)..."
                className="flex-1 h-24 p-3 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs focus:outline-none"
              />
              <button
                onClick={() => {
                  try {
                    const parts = inputA.trim().split('.');
                    if (parts.length < 2) throw new Error('Geçerli JWT formatı değil');
                    const decodePart = (str: string) =>
                      JSON.parse(
                        decodeURIComponent(
                          escape(atob(str.replace(/-/g, '+').replace(/_/g, '/')))
                        )
                      );
                    const header = decodePart(parts[0]);
                    const payload = decodePart(parts[1]);
                    setOutput(JSON.stringify({ header, payload, signature: parts[2] || '' }, null, 2));
                  } catch (e) {
                    setOutput(`JWT Çözümleme Hatası: ${(e as Error).message}`);
                  }
                }}
                className="px-4 rounded-2xl mog-btn-primary text-xs font-semibold shrink-0"
              >
                Çözümle
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-black/25 border border-[var(--mog-border)] font-mono-code text-xs overflow-auto min-h-[240px]">
              {output || 'JWT çıktısı burada görünecek...'}
            </pre>
          </div>
        )}

        {(activeToolId === 'base64' || activeToolId === 'url-codec') && (
          <div className="space-y-3">
            <textarea
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              className="w-full h-36 p-3.5 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  try {
                    if (activeToolId === 'base64') {
                      setOutput(btoa(unescape(encodeURIComponent(inputA))));
                    } else {
                      setOutput(encodeURIComponent(inputA));
                    }
                  } catch (e) {
                    setOutput(`Kodlama hatası: ${(e as Error).message}`);
                  }
                }}
                className="px-4 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
              >
                Kodla (Encode)
              </button>
              <button
                onClick={() => {
                  try {
                    if (activeToolId === 'base64') {
                      setOutput(decodeURIComponent(escape(atob(inputA.trim()))));
                    } else {
                      setOutput(decodeURIComponent(inputA));
                    }
                  } catch (e) {
                    setOutput(`Çözümleme hatası: ${(e as Error).message}`);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
              >
                Çöz (Decode)
              </button>
            </div>
            <textarea
              readOnly
              value={output}
              className="w-full h-36 p-3.5 rounded-2xl bg-black/20 border border-[var(--mog-border)] font-mono-code text-xs focus:outline-none"
            />
          </div>
        )}

        {activeToolId === 'regex-tester' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={regexPattern}
                onChange={(e) => setRegexPattern(e.target.value)}
                placeholder="Regex deseni..."
                className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
              />
              <input
                type="text"
                value={regexFlags}
                onChange={(e) => setRegexFlags(e.target.value)}
                placeholder="Bayraklar (g, i, m)"
                className="w-24 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
              />
            </div>
            <textarea
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              className="w-full h-36 p-3.5 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
            />
            <div className="p-4 rounded-2xl bg-black/20 border border-[var(--mog-border)] space-y-2">
              <div className="text-xs font-semibold">
                Eşleşmeler ({regexMatches.length} adet bulundu)
              </div>
              <div className="flex flex-wrap gap-2">
                {regexMatches.map((m, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-[var(--mog-primary)]/25 border border-[var(--mog-primary)]/40 font-mono-code text-xs"
                  >
                    {m.match} <span className="text-[10px] opacity-70">@{m.index}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {['html-formatter', 'css-formatter', 'js-formatter', 'sql-formatter'].includes(activeToolId) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold">Kaynak Kod</span>
                <button
                  onClick={() => {
                    if (activeToolId === 'html-formatter') setOutput(formatHtmlCode(inputA));
                    if (activeToolId === 'css-formatter') setOutput(formatCssCode(inputA));
                    if (activeToolId === 'js-formatter') setOutput(formatJsCode(inputA));
                    if (activeToolId === 'sql-formatter') setOutput(formatSqlCode(inputA));
                  }}
                  className="px-3 py-1 rounded-lg mog-btn-primary text-xs font-semibold"
                >
                  Biçimlendir
                </button>
              </div>
              <textarea
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                className="flex-1 min-h-[340px] p-3.5 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold">Biçimlendirilmiş Çıktı</span>
              <textarea
                readOnly
                value={output}
                className="flex-1 min-h-[340px] p-3.5 rounded-2xl bg-black/20 border border-[var(--mog-border)] font-mono-code text-xs"
              />
            </div>
          </div>
        )}

        {activeToolId === 'markdown' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
            <textarea
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              className="min-h-[360px] p-4 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
            />
            <div
              className="min-h-[360px] p-5 rounded-2xl bg-black/20 border border-[var(--mog-border)] prose prose-invert prose-sm max-w-none overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: marked.parse(inputA || '') as string }}
            />
          </div>
        )}

        {activeToolId === 'color-converter' && (
          <div className="mog-glass rounded-2xl p-6 max-w-xl space-y-4">
            <div className="flex items-center gap-4">
              <input
                type="color"
                value={colorDetails.hex}
                onChange={(e) => setColorHex(e.target.value)}
                className="w-20 h-20 rounded-2xl cursor-pointer bg-transparent"
              />
              <div className="space-y-2 flex-1">
                <input
                  type="text"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
                />
                <div className="text-xs text-[var(--mog-text-muted)]">
                  Renk seçiciden veya HEX girişinden anlık dönüştürün.
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'HEX', val: colorDetails.hex },
                { label: 'RGB', val: colorDetails.rgb },
                { label: 'HSL', val: colorDetails.hsl },
              ].map((c) => (
                <button
                  key={c.label}
                  onClick={() => copyText(c.val)}
                  className="p-3 rounded-xl bg-black/25 border border-[var(--mog-border)] text-left hover:border-[var(--mog-primary)]"
                >
                  <div className="text-[10px] text-[var(--mog-text-muted)]">{c.label}</div>
                  <div className="font-mono-code text-xs font-semibold mt-0.5">{c.val}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeToolId === 'uuid' && (
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-3">
              <label className="text-xs">Adet:</label>
              <input
                type="number"
                min={1}
                max={50}
                value={uuidCount}
                onChange={(e) => setUuidCount(Number(e.target.value))}
                className="w-20 px-3 py-1.5 rounded-xl bg-black/30 border border-[var(--mog-border)] text-xs"
              />
              <button
                onClick={() => {
                  const list = Array.from({ length: Math.min(50, Math.max(1, uuidCount)) }, () =>
                    crypto.randomUUID()
                  );
                  setOutput(list.join('\n'));
                }}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl mog-btn-primary text-xs font-semibold"
              >
                <RefreshCw size={13} /> UUID Oluştur
              </button>
            </div>
            <textarea
              readOnly
              value={output}
              placeholder="UUID listesi için Oluştur butonuna tıklayın..."
              className="w-full h-56 p-3.5 rounded-2xl bg-black/20 border border-[var(--mog-border)] font-mono-code text-xs"
            />
          </div>
        )}

        {activeToolId === 'qr-generator' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <label className="text-xs font-semibold block">QR İçeriği (URL veya Metin)</label>
              <textarea
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                className="w-full h-36 p-3.5 rounded-2xl bg-black/30 border border-[var(--mog-border)] text-xs"
              />
            </div>
            <div className="mog-glass rounded-2xl p-6 flex flex-col items-center gap-4">
              {qrDataUrl && <img src={qrDataUrl} alt="QR Kod" className="w-52 h-52 rounded-xl" />}
              <a
                href={qrDataUrl}
                download="mog-qr-kod.png"
                className="px-4 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
              >
                PNG Olarak İndir
              </a>
            </div>
          </div>
        )}

        {activeToolId === 'timestamp' && (
          <div className="mog-glass rounded-2xl p-5 max-w-xl space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={unixInput}
                onChange={(e) => setUnixInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
              />
              <button
                onClick={() => setUnixInput(String(Math.floor(Date.now() / 1000)))}
                className="px-3 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
              >
                Şimdi
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {(() => {
                const n = Number(unixInput) || 0;
                const ms = unixInput.length > 11 ? n : n * 1000;
                const d = new Date(ms);
                return (
                  <>
                    <div className="p-3 rounded-xl bg-black/25 border border-[var(--mog-border)]">
                      <span className="text-[var(--mog-text-muted)]">Yerel Tarih (TR): </span>
                      <strong>{d.toLocaleString('tr-TR')}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-black/25 border border-[var(--mog-border)]">
                      <span className="text-[var(--mog-text-muted)]">ISO 8601 (UTC): </span>
                      <strong className="font-mono-code">{isNaN(d.getTime()) ? 'Geçersiz' : d.toISOString()}</strong>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {activeToolId === 'hash' && (
          <div className="space-y-4">
            <textarea
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="Hash hesaplanacak metni girin..."
              className="w-full h-28 p-3.5 rounded-2xl bg-black/30 border border-[var(--mog-border)] text-xs"
            />
            <div className="space-y-2">
              {Object.entries(hashes).map(([algo, val]) => (
                <div
                  key={algo}
                  onClick={() => copyText(val)}
                  className="p-3 rounded-xl bg-black/25 border border-[var(--mog-border)] cursor-pointer hover:border-[var(--mog-primary)]"
                >
                  <div className="text-[10px] font-bold text-[var(--mog-accent)]">{algo}</div>
                  <div className="font-mono-code text-xs break-all mt-0.5">{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeToolId === 'api-tester' || activeToolId === 'webhook-tester') && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {activeToolId === 'api-tester' && (
                <select
                  value={apiMethod}
                  onChange={(e) => setApiMethod(e.target.value as typeof apiMethod)}
                  className="px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)] text-xs font-bold"
                >
                  {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="https://api.ornek.com/v1/kaynak"
                className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
              />
              <button
                onClick={() => runNetworkFetch(activeToolId === 'webhook-tester' ? 'webhook' : 'api')}
                disabled={apiLoading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
              >
                <Play size={13} /> {apiLoading ? 'Gönderiliyor...' : 'İsteği Gönder'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Başlıklar (JSON)</label>
                  <textarea
                    value={apiHeaders}
                    onChange={(e) => setApiHeaders(e.target.value)}
                    className="w-full h-28 p-3 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">İstek Gövdesi (Body)</label>
                  <textarea
                    value={apiBody}
                    onChange={(e) => setApiBody(e.target.value)}
                    className="w-full h-36 p-3 rounded-2xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Yanıt</label>
                <textarea
                  readOnly
                  value={output}
                  placeholder="Yanıt başlıkları ve gövdesi burada görünecek..."
                  className="w-full h-[284px] p-3 rounded-2xl bg-black/20 border border-[var(--mog-border)] font-mono-code text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {['http-headers', 'dns-lookup', 'ssl-inspector', 'robots-viewer', 'sitemap-viewer'].includes(activeToolId) && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={targetDomain}
                onChange={(e) => setTargetDomain(e.target.value)}
                placeholder="https://example.com"
                className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code text-xs"
              />
              {activeToolId === 'dns-lookup' && (
                <select
                  value={dnsType}
                  onChange={(e) => setDnsType(e.target.value as typeof dnsType)}
                  className="px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)] text-xs font-bold"
                >
                  {['A', 'AAAA', 'MX', 'TXT', 'NS'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              )}
              <button
                onClick={() => {
                  const map: Record<string, 'headers' | 'dns' | 'ssl' | 'robots' | 'sitemap'> = {
                    'http-headers': 'headers',
                    'dns-lookup': 'dns',
                    'ssl-inspector': 'ssl',
                    'robots-viewer': 'robots',
                    'sitemap-viewer': 'sitemap',
                  };
                  runNetworkFetch(map[activeToolId]);
                }}
                disabled={apiLoading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
              >
                <Play size={13} /> {apiLoading ? 'Sorgulanıyor...' : 'Sorgula'}
              </button>
            </div>

            <textarea
              readOnly
              value={output}
              placeholder="Sorgu sonucu burada listelenecek..."
              className="w-full min-h-[340px] p-4 rounded-2xl bg-black/20 border border-[var(--mog-border)] font-mono-code text-xs"
            />
          </div>
        )}
      </div>
    </div>
  );
};
