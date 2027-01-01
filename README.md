# MOG Browser — Yeni Nesil Profesyonel Masaüstü Tarayıcı

**MOG Software** tarafından geliştirilen **MOG Browser**, günlük internet deneyimi ile profesyonel yazılım geliştirme araçlarını tek bir çatı altında birleştiren, yüksek performanslı, tamamen kişiselleştirilebilir Windows masaüstü internet tarayıcısıdır.

## Temel Özellikler

- **Gerçek Chromium Motoru (Electron + Context Isolation + Sandbox):** Güvenli IPC mimarisi ve yerel SQLite (`better-sqlite3`) veri depolama.
- **%100 Türkçe Arayüz & Genişletilebilir Dil Sistemi:** Menü, ayar, bildirim ve araçların tamamı Türkçe.
- **Gelişmiş Kişiselleştirme & 9 Hazır Tema:** `MOG Purple`, `Midnight`, `OLED Black`, `Arctic`, `Ocean`, `Forest`, `Crimson`, `Minimal White`, `Cyberpunk` + canlı özel tema oluşturucu, JSON içe/dışa aktarma.
- **Esnek Yerleşim:** Yatay veya dikey sekmeler, sekme grupları, sabit sekmeler, sekme uyku modu, sağ/sol kenar çubuğu, özelleştirilebilir araç çubuğu ve yer imleri çubuğu.
- **İmza Yeni Sekme Dashboard'u:** Sürükle-bırak ve boyutlandırılabilir widget sistemi (Tarayıcı İstatistikleri, Son Ziyaret Edilenler, Hava Durumu, Son İndirmeler, Takvim, Yapılacaklar Listesi, Hızlı Notlar, Haber Akışı), özelleştirilebilir arka plan (görsel, gradient, düz renk).
- **MOG Developer Center (23 Geliştirici Aracı):** JSON biçimlendirici/doğrulayıcı, JWT çözücü, Base64, URL kodlayıcı, Regex test aracı, HTML/CSS/JS/SQL biçimlendiriciler, Markdown düzenleyici, Renk dönüştürücü, UUID, QR kod oluşturucu, Zaman damgası, Hash (Web Crypto), API/Webhook test aracı, HTTP başlık inceleyici, DNS (DoH) sorgulama, SSL inceleyici, Robots.txt & Sitemap görüntüleyici + Chromium DevTools erişimi.
- **Çalışma Alanları (Workspaces):** Yazılım Geliştirme, Günlük Kullanım, Araştırma, İş, Eğlence ve özel çalışma alanları.
- **Üretkenlik Araçları:** İki siteyi yan yana görüntüleme (Bölünmüş Görünüm), Resim İçinde Resim, Ekran Görüntüsü, Okuma Modu, Sayfa Çevirisi, Odak Modu, Profiller ve Misafir Profili.
- **MOG AI Asistanı:** OpenAI uyumlu API, Google Gemini, Anthropic Claude ve OpenRouter desteği. API anahtarı yerel olarak saklanır; kullanıcı izni olmadan sayfa içeriği gönderilmez.

## Windows Kurulum ve Derleme

```bash
# 1. Bağımlılıkları yükleyin
npm install
npm install --save-dev electron electron-builder
npm install better-sqlite3

# 2. Arayüzü ve Electron ana sürecini derleyin
npm run build
npx tsc -p tsconfig.electron.json

# 3. Windows x64 Kurulum (.exe) ve Portable (.exe) üretin
npx electron-builder --config electron-builder.yml --win
```

Üretilen dosyalar `release/` klasöründe oluşturulur:
- `mog-browser-2.0.0-x64-nsis.exe` (Windows Kurulum Sihirbazı — Masaüstü ve Başlat Menüsü kısayolları ile)
- `mog-browser-2.0.0-portable-x64.exe` (Kurulumsuz Taşınabilir Sürüm)
