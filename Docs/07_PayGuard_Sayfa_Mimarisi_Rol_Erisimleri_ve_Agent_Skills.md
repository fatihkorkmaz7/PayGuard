# PayGuard — Kapsamlı Arayüz (UI/UX) Sayfa Mimarisi, Rol Tabanlı Görünüm ve Ekran Tasarım Spesifikasyonu

**Ders:** Yazılım Kalite ve Güvence Standartları  
**Ders Sorumlusu:** Dr. Öğr. Üyesi Selami Bağrıyanık  
**Proje Adı:** PayGuard — Çok Kiracılı B2B Bayi Cüzdan ve Merkezi Ödeme Yönetim Platformu  
**Doküman Sürümü:** v1.0  
**Doküman Amacı:** Sistemde yer alacak tüm sayfaların, kimin (hangi rolün) neyi görebileceğinin, her ekranda bulunacak bileşenlerin, veri tablolarının, işlem butonlarının, görselleştirmelerin ve dış genişletilebilirlik imkanlarının (Agent Skills mimarisi dahil) en ince ayrıntısına kadar önceden planlanması.

---

## 1. Arayüz Mimarisi ve Rol Tabanlı Erişim Matrisi (RBAC UI Matrix)

PayGuard platformu; **Responsive React 18 + TypeScript + Tailwind CSS** altyapısıyla geliştirilmiş tek sayfalı bir kurumsal yönetim uygulamasıdır (SPA). Ekranlar ve gezinme menüsü (Sidebar), oturum açan kullanıcının rolüne (`Role-Based Access Control - RBAC`) ve kiracı kimliğine (`tenant_id`) göre dinamik olarak filtrelenir.

### Sistemdeki Roller:
1. **Süper Yönetici (Platform Super Admin):** Çok kiracılı yapıyı yönetir, yeni şirket/kiracı açar, sistem genel denetim ve performans metriklerini görür.
2. **Kiracı Finans Yöneticisi (Checker):** Şirketin ana finans yetkilisidir. 50.000 TL üzeri bekleyen transferleri onaylar/reddeder, limitleri belirler, finansal mutabakat raporlarını çeker.
3. **Finans Operatörü (Maker):** Cüzdan transferlerini başlatır, bakiye yükleme emirleri girer, bayi cüzdan hareketlerini izler. Tek başına yüksek tutarlı transferi tamamlayamaz.
4. **Bayi / Acente Yetkilisi (Dealer User):** Sadece kendi bayisine ait sanal cüzdanı, mevcut bakiyesini, geçmiş işlem dekontlarını görür ve sanal POS ile cüzdanına bakiye yükleyebilir.
5. **Uyum ve Güvenlik Sorumlusu (Compliance / Auditor):** Değiştirilemez denetim izlerini (`audit_logs`), şüpheli fraud alarmlarını ve kara liste kayıtlarını inceler; finansal işlem yapamaz (Read-Only).

---

### Sayfa ve Yetki Erişim Matrisi

| Sayfa No | Sayfa / Ekran Adı | Rota (URL) | Super Admin | Checker (Onaycı) | Maker (Operatör) | Dealer (Bayi) | Auditor (Denetçi) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **P01** | Giriş & Çok Faktörlü Doğrulama | `/login`, `/verify-2fa` | Girebilir | Girebilir | Girebilir | Girebilir | Girebilir |
| **P02** | Şifremi Unuttum / Sıfırlama | `/forgot-password`, `/reset-password` | Girebilir | Girebilir | Girebilir | Girebilir | Girebilir |
| **P03** | Yönetici Finans Özeti (Dashboard) | `/dashboard/executive` | Tam | Tam | Kısıtlı | Erişim Yok | Salt Okunur |
| **P04** | Bayi Cüzdanım & Özet Ekranı | `/portal/dealer-dashboard` | Erişim Yok | Erişim Yok | Erişim Yok | Tam | Erişim Yok |
| **P05** | Bayi & Cüzdan Yönetim Listesi | `/wallets/management` | Tam | Tam | Tam | Kendi Cüzdanı | Salt Okunur |
| **P06** | Cüzdan Detay & Hareketler | `/wallets/:id` | Tam | Tam | Tam | Kendi Cüzdanı | Salt Okunur |
| **P07** | Bakiye Transfer Ekranı | `/transfers/new` | Erişim Yok | Erişim Yok | Tam (Maker) | Kendi Cüzdanı | Erişim Yok |
| **P08** | Çift Kontrollü Onay Masası (Maker-Checker)| `/transfers/approvals` | Erişim Yok | Tam (Checker) | Sadece Takip | Erişim Yok | Salt Okunur |
| **P09** | Sanal POS ile Cüzdana Yükleme | `/payments/top-up` | Erişim Yok | Erişim Yok | Tam | Tam | Erişim Yok |
| **P10** | İşlem Geçmişi & Dekont Sorgulama | `/transactions/history` | Tam | Tam | Tam | Kendi İşlemleri| Salt Okunur |
| **P11** | Risk, Fraud ve Kara Liste Yönetimi | `/security/fraud-rules` | Tam | Tam | Erişim Yok | Erişim Yok | Salt Okunur |
| **P12** | Değiştirilemez Denetim İzi (Audit Trail) | `/compliance/audit-logs` | Tam | Salt Okunur | Erişim Yok | Erişim Yok | Tam |
| **P13** | Çok Kiracılı Şirket & Bayi Tanımları | `/admin/tenants-dealers` | Tam | Salt Okunur | Erişim Yok | Erişim Yok | Salt Okunur |
| **P14** | Sistem Ayarları, API Anahtarları & Webhook | `/settings/developer-api` | Tam | Salt Okunur | Erişim Yok | Erişim Yok | Salt Okunur |
| **P15** | Agent Skills & Otonom Kalite Portali | `/settings/agent-skills` | Tam | Salt Okunur | Erişim Yok | Erişim Yok | Salt Okunur |

---

## 2. Sayfa Sayfa Detaylı Ekran Tasarımları ve Fonksiyonel Bileşenler

---

### Sayfa P01: Giriş ve Güvenli Doğrulama Ekranı (`/login`, `/verify-2fa`)
* **Kullanıcı Kitlesi:** Tüm roller.
* **Görsel Düzen:** Minimalist, güven veren koyu lacivert/antrasit kurumsal tema; ortalanmış giriş kartı.
* **Bileşenler ve Giriş Alanları:**
  1. *Firma / Kiracı Kodu (Tenant Identifier):* Çok kiracılı izolasyonun ilk adımı.
  2. *Kullanıcı Adı / E-Posta*
  3. *Parola Alanı:* Güvenli maskeleme ve görünürlük ikonu.
  4. *Giriş Butonu:* Brute-force saldırılarına karşı ardışık 5 hatalı girişte 15 dakika kilitleme (CAPTCHA / Rate-Limit tetikleyici).
  5. *2FA OTP Modalı:* SMS veya Authenticator TOTP 6 haneli kod doğrulama alanı.
* **Kalite ve Güvenlik Güvencesi:** TLS 1.3 zorunluluğu, Parolaların asla istemcide düz metin loglanmaması, HTTP-Only güvenli JWT Cookie veya Authorization Bearer token üretimi.

---

### Sayfa P02: Şifremi Unuttum ve Sıfırlama Ekranı (`/forgot-password`, `/reset-password`)
* **Kullanıcı Kitlesi:** Parolasını sıfırlamak isteyen tüm kullanıcılar.
* **Bileşenler:** E-posta girdi alanı, 15 dakika geçerli tek kullanımlık kriptografik sıfırlama linki üretimi, en az 12 karakterli karmaşık şifre kontrol çubuğu (küçük harf, büyük harf, rakam, özel karakter gereksinimi).

---

### Sayfa P03: Yönetici Finans Özeti (Executive Dashboard — `/dashboard/executive`)
* **Kullanıcı Kitlesi:** Finans Müdürü (Checker), Operasyon Yöneticisi, Super Admin.
* **Görsel Düzen:** Üstte 4 adet KPI kartı, ortada interaktif grafikler, altta son riskli işlemler ve bekleyen onaylar masası.
* **Ekrandaki Görünümler ve Bileşenler:**
  1. **KPI Metrik Kartları:**
     * *Toplam Ağ Bakiyesi:* Kiracıya ait tüm bayilerin sanal cüzdanlarındaki konsolide toplam meblağ (Örn: ₺14.280.500,00).
     * *Günlük İşlem Hacmi & Adedi:* Bugün gerçekleşen transfer ve tahsilat toplamı (Örn: ₺1.450.200,00 — 312 İşlem).
     * *Bekleyen Maker-Checker Onayları:* Onay bekleyen 50.000 TL üzeri işlem adedi (Kırmızı rozet ile bildirim).
     * *Engellenen / Şüpheli Fraud İşlemleri:* Son 24 saatte kural motoruna takılan işlem sayısı.
  2. **Görsel Grafikler (Recharts / Chart.js):**
     * *Haftalık Nakit Akış Grafiği (Alan Grafiği):* Giren bakiye (Sanal POS) vs Çıkan bakiye (Bayi Transferleri).
     * *Bayi Bakiye Dağılımı (Donut Grafik):* En yüksek hacimli ilk 5 bayinin toplam bakiyedeki payı.
  3. **Hızlı Aksiyon Butonları:**
     * `[Yeni Transfer Başlat]` (Maker için)
     * `[Onay Masasına Git]` (Checker için)
     * `[Gün Sonu Mutabakat Raporu İndir (Excel/PDF)]`

---

### Sayfa P04: Bayi Cüzdanım ve Özet Portali (`/portal/dealer-dashboard`)
* **Kullanıcı Kitlesi:** Yalnızca Bayi / Acente Kullanıcısı (`Dealer User`).
* **Ekrandaki Görünümler ve Bileşenler:**
  1. **Kullanılabilir Bakiye Kartı:** Bayinin o anki net harcanabilir bakiyesi, bloke bakiye (varsa) ve cüzdan IBAN/Hesap numarası.
  2. **Hızlı Bakiye Yükleme Widget'ı:** Tutar seçimi (₺1.000, ₺5.000, ₺10.000 veya Serbest Tutar) ve `[Kredi Kartı ile Yükle]` butonu.
  3. **Son 10 Cüzdan Hareketi Tablosu:** İşlem tarihi, tipi (POS Yükleme, Dağıtıcıya Ödeme, İade), tutar (Yeşil +, Kırmızı -) ve anlık dekont indirme linki.

---

### Sayfa P05: Bayi ve Cüzdan Yönetim Listesi (`/wallets/management`)
* **Kullanıcı Kitlesi:** Maker, Checker, Super Admin, Auditor.
* **Fonksiyonlar ve Filtreleme:**
  * Şirkete bağlı tüm bayilerin listesi: Bayi Kodu, Bayi Adı, Cüzdan No, Bakiye, Cüzdan Durumu (`AKTİF`, `DONDURULMUŞ`, `LİMİT_AŞIMI`), Son Hareket Tarihi.
  * *Arama & Filtreleme:* Bayi adına göre, bakiye aralığına göre (Örn: > 100.000 TL), bloke durumuna göre anlık arama.
  * *İşlem Menüsü:* `[Detayı Gör]`, `[Cüzdanı Geçici Dondur]`, `[Limit Güncelle]`.

---

### Sayfa P06: Cüzdan Detay ve Bakiye Hareketleri (`/wallets/:id`)
* **Kullanıcı Kitlesi:** İlgili bayi kullanıcısı veya genel finans yöneticileri.
* **Görünümler:**
  1. *Cüzdan Üst Bilgileri:* Cüzdan ID, Sahip Bayi, Güncel Bakiye, Ayrılmış/Bloke Tutar, Para Birimi (TRY/USD/EUR).
  2. *Değişiklik Tarihçesi (Ledger Log):* Her bir hareketin öncesi bakiye, işlem tutarı ve sonrası bakiye kaydı.
  3. *Doğrulama İmzası:* İşlemin veritabanındaki hash bütünlüğü.

---

### Sayfa P07: Bakiye Transfer Ekranı (`/transfers/new`)
* **Kullanıcı Kitlesi:** Finans Operatörü (`Maker`) veya Bayi Yetkilisi.
* **Bileşenler ve Giriş Alanları:**
  1. *Kaynak Cüzdan:* Otomatik seçili veya açılır listeden seçilir.
  2. *Hedef Cüzdan / Bayi Seçimi:* Bayi kodu girildiğinde unvan otomatik doğrulanır (Lookup).
  3. *Transfer Tutarı:* Kuruş hassasiyetli sayısal girdi (`Decimal(18, 2)`).
  4. *Açıklama / Fatura No:* Transfer sebebi.
  5. *Dinamik Kural Uyarısı:* Tutar 50.000 TL'yi aştığında arayüzde sarı uyarı belirir:  
     > *"Bu transfer tutarı çift kontrollü onay gerektirmektedir. İşlem Onay Masası'na iletilecektir."*
  6. *Transferi Gönder Butonu:* Arka planda `X-Idempotency-Key` UUID v4 anahtarı oluşturarak tekil gönderim yapar.

---

### Sayfa P08: Çift Kontrollü Onay Masası (Maker-Checker Hub — `/transfers/approvals`)
* **Kullanıcı Kitlesi:** Finans Müdürü (`Checker`).
* **Kritik Rol:** Ayrılmış yetki (Separation of Duties) ilkesinin kalbidir.
* **Ekrandaki Tablo ve Aksiyonlar:**
  * **Onay Bekleyenler Listesi:** İstek Zamanı, İşlemi Başlatan (Maker), Kaynak Bayi, Hedef Bayi, Tutar, Risk Skoru.
  * **Detay İnceleme Modalı:** İşlem ayrıntıları, Maker notu, bayinin son 30 günlük transfer alışkanlığı.
  * **Karar Butonları:**
    * `[ONAYLA]` (Yeşil): Tıklandığında Checker'a SMS/OTP doğrulaması sorar; doğrulandıktan sonra atomik olarak `SELECT FOR UPDATE` ile bakiyeyi aktarır.
    * `[REDDET]` (Kırmızı): Zorunlu ret gerekçesi girilerek işlem iptal edilir, Maker'a bildirim düşer.

---

### Sayfa P09: Sanal POS ile Bakiye Yükleme Ekranı (`/payments/top-up`)
* **Kullanıcı Kitlesi:** Bayi Yetkilisi, Operatör.
* **Ekran Elemanları:**
  1. Tutar Girişi.
  2. Kart Sahibi Ad Soyad, 16 Haneli Kart Numarası, Son Kullanma Tarihi (AA/YY), CVV.
  3. PCI-DSS Uyumlu Görsel Kredi Kartı Animasyonu.
  4. 3D Secure Doğrulama Simülasyonu (Banka SMS Onay iframe/modalı).
  5. Başarılı/Başarısız Dekont Ekranı ve Yazdır/PDF İndir butonu.

---

### Sayfa P10: İşlem Geçmişi ve Dekont Sorgulama (`/transactions/history`)
* **Kullanıcı Kitlesi:** Tüm roller (Yetkileri dahilinde filtrelenmiş veriyi görür).
* **Özellikler:**
  * Çok kriterli filtreleme: Tarih aralığı, işlem tipi (Transfer, POS, İade), min-max tutar, durum (`BAŞARILI`, `REDDEDİLDİ`, `ONAY_BEKLİYOR`).
  * Tabloda tek tıkla dijital mühürlü PDF Dekont indirme (`/api/v1/transactions/:id/receipt`).

---

### Sayfa P11: Risk, Fraud ve Kara Liste Yönetimi (`/security/fraud-rules`)
* **Kullanıcı Kitlesi:** Güvenlik & Risk Mühendisi, Checker, Super Admin.
* **Görünümler:**
  1. **Aktif Kurallar Paneli (Aç/Kapa Switchleri):**
     * *Velocity Kuralı:* "10 dakika içinde aynı cüzdandan 5'ten fazla transfer denemesi olursa hesabı geçici dondur."
     * *Tek Seferlik Yüksek Tutar Kuralı:* "Tek seferde 250.000 TL üzeri işlemlere doğrudan kırmızı alarm ver."
     * *Gece İşlemleri Filtresi:* 00:00 - 06:00 arası transferlerde ek risk puanı ekle.
  2. **Kara Liste (Blacklist) Tablosu:**
     * Yasaklı IBAN'lar, bloke edilmiş IP adresleri, şüpheli vergi kimlik numaraları.
     * `[Yeni Kara Liste Kaydı Ekle]` butonu.

---

### Sayfa P12: Değiştirilemez Denetim İzi (Audit Trail — `/compliance/audit-logs`)
* **Kullanıcı Kitlesi:** Denetçi (`Auditor`), Super Admin.
* **Yapı:** Yalnızca ekleme yapılabilen (`append-only`) sistem günlüğü.
* **Tablo Sütunları:**
  * Zaman Damgası (Milisaniye hassasiyetli UTC).
  * Kullanıcı & Rol (Kim yaptı?).
  * İstemci IP ve User-Agent (Nereden yaptı?).
  * Olay Tipi (`LOGIN_SUCCESS`, `TRANSFER_REQUESTED`, `MAKER_CHECKER_APPROVED`, `WALLET_FROZEN`).
  * Önceki Değer / Yeni Değer (JSON formatında diff).
  * Kayıt Bütünlük Hash'i (SHA-256 zinciri).

---

### Sayfa P13: Çok Kiracılı Şirket ve Bayi Tanımları (`/admin/tenants-dealers`)
* **Kullanıcı Kitlesi:** Super Admin.
* **Özellikler:** Yeni kurumsal kiracı açma (Tenant Onboarding), şirket vergi dairesi ve iletişim bilgileri, bayilik hiyerarşisi oluşturma, alt bayi sınırları belirleme.

---

### Sayfa P14: Sistem Ayarları, API Anahtarları ve Webhook Yapılandırması (`/settings/developer-api`)
* **Kullanıcı Kitlesi:** Super Admin, Teknik Entegratör.
* **Özellikler:** Dış ERP (SAP, Logo, Netsis) entegrasyonları için API Key ve Secret Key üretimi, Webhook uç noktası tanımlama (`payment.completed`, `transfer.rejected` olayları için).

---

### Sayfa P15: Gelişmiş Ayarlar ve Eklenti Portali (Opsiyonel — `/settings/plugins`)
* **Kullanıcı Kitlesi:** Super Admin.
* **Fonksiyon:** Temel sistem parametrelerinin yönetimi ve sisteme opsiyonel olarak dış bot/entegrasyon yeteneklerinin tanımlanabildiği modüler ayar sayfası.

---

## 3. Geleceğe Yönelik Genişletilebilirlik: Agent Skills (Opsiyonel Not)

> [!NOTE] Opsiyonel Vizyon Notu
> Bu başlık projenin zorunlu teslimatlarından biri olmayıp; mimarinin geleceğe dönük modülerliğini ve otonom yazılım kalitesi vizyonunu göstermek amacıyla **tamamen opsiyonel** olarak düşünülmüştür.

Sistem altyapısı istendiği takdirde, [Find awesome Agent Skills](https://agent-skills.md/) kataloğunda yer alan açık standartlardaki otonom yeteneklerin (skills) sisteme webhook veya CLI adaptörü aracılığıyla bağlanmasına imkan verecek şekilde açık mimariyle tasarlanmıştır.

* **Olası Kullanım Senaryosu:** İhtiyaç duyulursa finansal mutabakat kontrolü veya CI/CD test raporlama gibi işlemler için [agent-skills.md](https://agent-skills.md/) üzerinden hazır ajan kuralları sisteme harici bir servis olarak tanımlanabilir.
* **Mevcut Durum:** Sistem bu yetenekler olmadan da kendi çekirdek kuralları (Fraud Engine, Maker-Checker, Idempotency) ile %100 eksiksiz çalışmaktadır.

---

## 4. Kullanıcı Deneyimi (UX), Bildirimler ve Hata Yönetimi İlkeleri

1. **Anlık WebSocket / SSE Bildirimleri:**
   * Maker bir transfer talebi girdiğinde, Checker'ın ekranında sayfa yenilenmeden sağ üstten toast bildirim düşer: *"Yeni Onay Talebi: Bayi A -> 75.000 TL"*.
2. **Kritik İşlem Onay Modalları:**
   * Cüzdan dondurma, yüksek tutarlı transfer ve kara listeye alma gibi geri dönüşü zor işlemlerde kullanıcıya ikinci bir onay diyaloğu sunulur.
3. **Sıfır Sessiz Hata (Zero Silent Failures):**
   * Kullanıcı arayüzünde hiçbir API hatası cevapsız kalmaz. Backend'den dönen RFC 7807 uyumlu Problem Details JSON yanıtları (Örn: `INSUFFICIENT_BALANCE`, `VELOCITY_LIMIT_EXCEEDED`) kullanıcıya anlaşılır Türkçe mesajlarla gösterilir.
