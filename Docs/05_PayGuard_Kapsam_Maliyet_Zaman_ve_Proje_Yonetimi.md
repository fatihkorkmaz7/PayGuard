# PayGuard — Proje Kapsamı, Maliyet, Zaman ve Proje Yönetimi Planı (Demir Üçgen & Bileşik Kaplar Analizi)

**Ders:** Yazılım Kalite ve Güvence Standartları  
**Ders Sorumlusu:** Dr. Öğr. Üyesi Selami Bağrıyanık  
**Proje Adı:** PayGuard — Çok Kiracılı B2B Bayi Cüzdan ve Merkezi Ödeme Yönetim Platformu  
**Doküman Sürümü:** v1.0 (Faz 3 Baz Alınarak Hazırlanmıştır)  
**Hazırlayan Ekip:** PayGuard Çekirdek Mühendislik Ekibi  

---

## 1. Yönetici Özeti ve Proje Sınırları

PayGuard projesi; kurumsal ana şirketlerin yüzlerce alt bayisi ve franchise ağı arasında dönen B2B tahsilat, bakiye transferi ve sanal POS süreçlerini merkezi, güvenli ve izlenebilir kılan finansal teknoloji platformudur. 

Finansal yazılımlarda kalite; sonradan testle kazandırılamayan, mimarinin çekirdeğinde yer alması zorunlu bir unsurdur. Proje yönetimi yaklaşımımız; ders kapsamında işlenen **Demir Üçgen (Iron Triangle)** ve **Bileşik Kaplar Prensibi** temel alınarak kurgulanmıştır.

---

## 2. Kapsam Yönetimi (Scope Management)

### 2.1. Dahil Olan Kapsam (In-Scope — MVP & Dönem Teslimi)

| Modül No | Modül Adı | Kapsam Detayı ve Fonksiyonel Sınırlar | Kalite ve Güvenlik Güvencesi |
| :--- | :--- | :--- | :--- |
| **M1** | **Çok Kiracılı Kimlik & Yetkilendirme** | Tenant bazlı veri izolasyonu, JWT tabanlı kimlik doğrulama, Rol Tabanlı Erişim Kontrolü (RBAC: Admin, Maker, Checker, Dealer). | Row Level Security (RLS) simülasyonu, SQL Injection korumalı repository katmanı. |
| **M2** | **Cüzdan & Bakiye İşlemleri** | Bayi sanal cüzdanları, bakiye sorgulama, cüzdanlar arası transfer, cüzdana sanal POS ile bakiye yükleme. | `SELECT ... FOR UPDATE` ile race condition ve eksi bakiye engelleme, ACID transaction güvencesi. |
| **M3** | **Çift Kontrollü Onay (Maker-Checker)** | 50.000 TL üzeri transferlerin Maker tarafından girilmesi, Checker tarafından OTP/onay ile serbest bırakılması. | Ayrılmış yetki (Separation of Duties), manipüle edilemez onay akışı. |
| **M4** | **Kural Tabanlı Sahtekarlık (Fraud Engine)** | Kara liste (IBAN/IP) denetimi, Velocity kuralı (10 dakikada en fazla 5 işlem), anomali tespiti. | Strategy Design Pattern ile genişletilebilir kural motoru, Redis/In-Memory hız optimizasyonu. |
| **M5** | **Idempotent İşlem & Ağ Geçidi** | Ağ kopmalarında mükerrer çekimi önleyen `X-Idempotency-Key` mekanizması, Sanal POS Mock Entegrasyonu. | Benzersiz anahtar kısıtı (Unique constraint), replay attack ve çift çekim koruması. |
| **M6** | **Değiştirilemez Denetim İzi (Audit Trail)** | Sistemdeki tüm finansal ve kritik eylemlerin sadece ekleme yapılabilen (append-only) loglanması. | Değiştirilemez log mimarisi, kim, ne zaman, nereden, hangi bakiyeyi değiştirdi kaydı. |

### 2.2. Kapsam Dışı / Ertelenen Unsurlar (Out-of-Scope / Deferred Scope)

Proje süresi ve akademik dönem sınırları doğrultusunda, **Bileşik Kaplar Prensibi** gereği kalite ve takvimden ödün vermemek adına aşağıdaki başlıklar bilinçli olarak Faz 5 sonrasına (Production Roadmap) ertelenmiştir:
*   **Gerçek Banka ISO 8583 / ISO 20022 Entegrasyonu:** Banka regülasyon ve canlı API onay süreçleri dönem teslimine yetişemeyeceğinden, endüstri standardı Mock Bank API ile ikame edilmiştir.
*   **Çok Bölgeli (Multi-Region) Aktif-Aktif Veritabanı Kümeleme:** Maliyet ve altyapı karmaşıklığı nedeniyle tek PostgreSQL instance + yedekleme modeli benimsenmiştir.
*   **Mobil Uygulama (Native iOS/Android):** UI gereksinimleri Responsive Web (React SPA) arayüzü ile karşılanacaktır.

---

## 3. İş Kırılım Yapısı (WBS — Work Breakdown Structure)

```
1.0 PAYGUARD PLATFORMU
├── 1.1 Çekirdek Altyapı & Mimari Tasarım
│   ├── 1.1.1 Temiz Mimari (Hexagonal/Layered) Dizin & Paket Kurulumu
│   ├── 1.1.2 PostgreSQL Veritabanı Şeması & Alembic Migrasyonları
│   └── 1.1.3 Docker-Compose Çok Konteynerli Ortam Yapılandırması
├── 1.2 Güvenlik & Kimlik Yönetimi
│   ├── 1.2.1 JWT Kimlik Doğrulama & PBKDF2/Argon2 Şifreleme
│   └── 1.2.2 Çok Kiracılı (Multi-Tenant) İzolasyon & Middleware
├── 1.3 Finansal Çekirdek & Cüzdan Motoru
│   ├── 1.3.1 Atomik Cüzdan Bakiye İşlemleri (Pessimistic Locking)
│   ├── 1.3.2 Cüzdanlar Arası Çift Taraflı Transfer & Deadlock Önleme
│   └── 1.3.3 Idempotency Middleware ve Mükerrer İşlem Filtresi
├── 1.4 Güvenlik & Risk Katmanı
│   ├── 1.4.1 Kural Tabanlı Motor (Fraud Engine - Strategy Pattern)
│   ├── 1.4.2 Maker-Checker Çift Onay Mekanizması
│   └── 1.4.3 Append-Only Güvenli Denetim (Audit Log) Servisi
└── 1.5 Kalite Güvence, Test & CI/CD
    ├── 1.5.1 Birim & Entegrasyon Testleri (PyTest)
    ├── 1.5.2 Yük ve Eşzamanlılık Testleri (Locust / Paralel Concurrency)
    └── 1.5.3 Statik Kod Analizi (Ruff & SonarQube) Kalite Kapıları
```

---

## 4. Demir Üçgen ve Bileşik Kaplar Analizi (Scope - Cost - Schedule - Quality)

Dr. Selami Bağrıyanık'ın ders kapsamında vurguladığı **Demir Üçgen (Iron Triangle)** modelinde:
$$\text{Kapsam (Scope)} \times \text{Maliyet/Kaynak (Cost)} \times \text{Zaman (Time)} \Longleftrightarrow \text{Kalite Çekirdeği (Quality)}$$

```
                   /\
                  /  \
                 /    \
  KAPSAM (Scope)/ KALİTE\ ZAMAN (Schedule)
               / ÇEKİRDEK\
              /____________\
             MALİYET (Cost/Kaynak)
```

### Bileşik Kaplar Prensibinin Projedeki Uygulanışı:
1. **Zaman (Sabit):** Akademik takvim ve Faz teslim tarihleri (Faz 1: Hafta 3, Faz 2: Hafta 5, Faz 3: Hafta 8, Faz 4: Hafta 11, Faz 5: Hafta 14) kesin ve esnetilemezdir.
2. **Maliyet/Kaynak (Sabit):** Ekip 5 mühendisle sınırlıdır, bütçe sıfır maliyetli açık kaynak teknolojilerle (Python, PostgreSQL, React, Docker) sınırlandırılmıştır.
3. **Kalite (Ödün Verilemez):** Finansal veri bütünlüğü, idempotency ve güvenlik açıklarının sıfır toleransı ilkesi kalite kapılarıyla güvenceye alınmıştır.
4. **Kapsam (Dinamik Ayar Vanası):** Takvim veya teknik zorluk baskısı oluştuğunda, kaliteyi düşürmek (örn. testleri atlamak veya concurrency kilidini kaldırmak) yerine **kapsam esnetilmiştir**. Gerçek banka entegrasyonu yerine Mock Gateway konulmuş, mobil native uygulama kapsamdan çıkarılmıştır.

---

## 5. Zaman Planı ve Kilometre Taşları (Schedule & Milestones)

| Dönem / Faz | Tarih Aralığı | Temel Odak ve Çıktılar | Kalite Kilometre Taşı (Milestone) |
| :--- | :--- | :--- | :--- |
| **Faz 1** | Hafta 1 – 3 | Problem tanımı, paydaş analizi, IEEE 830 SRS, McCall kalite modeli eşlemesi. | Gereksinim İncelemesi Onayı, Kalite hedefleri metrikleşti. |
| **Faz 2** | Hafta 4 – 5 | Stratejik kalite planı, Kalite Kapıları tanımı, Test Stratejisi, Security-by-Design risk analizi, DIR v1. | Test Planı & Risk Matrisi Onayı, Statik analiz eşikleri belirlendi. |
| **Faz 3** | Hafta 6 – 8 (26 Kasım) | **Mimarinin koda dökülmesi, ilk çalışan taslak demo, Peer Review & Refactoring, Concurrency yönetimi, DIR v2.** | **İlk Çalışan Kod Demosu, Kod İnceleme Raporu, %75+ Çekirdek Test Kapsamı.** |
| **Faz 4** | Hafta 9 – 11 | Kapsamlı doğrulama, Yük & Dayanıklılık testleri, Güvenlik (DAST/Penetrasyon) testleri, Hata düzeltme. | Yük Testi (500 TPS altında <200ms), 0 Kritik/Yüksek güvenlik açığı. |
| **Faz 5** | Hafta 12 – 14 | Ürün kabulü, Süreç olgunluk değerlendirmesi (CMMI/TMMi), Nihai Proje Raporu ve Sunumu. | %100 Kalite Kapısı Geçişi, İmzalı DIR Nihai Beyanı, Canlı Proje Sunumu. |

---

## 6. Maliyet ve Kaynak Yönetimi (Cost & Resource Allocation)

### 6.1. İnsan Kaynağı ve Efor Dağılımı

Toplam Proje Süresi: 14 Hafta  
Haftalık Mühendis Başına Efor: ~8 - 10 Saat  
Toplam Ekip Eforu: $5 \text{ Kişi} \times 9 \text{ Saat/Hafta} \times 14 \text{ Hafta} \approx \mathbf{630 \text{ Adam-Saat}}$

| Rol | Ekip Üyesi / Sorumluluk Alanı | Temel Efor Odağı |
| :--- | :--- | :--- |
| **Yazılım Mimarı & Finansal Çekirdek** | Fatih Korkmaz | Temiz mimari, Concurrency, ACID transferler, Idempotency, Peer Review liderliği. |
| **Güvenlik & Multi-Tenancy Müh.** | Ekip Üyesi 2 | JWT, RLS veri izolasyonu, Maker-Checker mantığı, Güvenlik risk analizi. |
| **Fraud & Risk Motoru Geliştirici** | Ekip Üyesi 3 | Kural tabanlı motor (Strategy pattern), Kara liste & Velocity kontrolleri. |
| **Ön Yüz (Frontend) & Entegrasyon** | Ekip Üyesi 4 | React SPA, Yönetim ve Bayi paneli, Mock POS API entegrasyonu. |
| **Kalite Güvence & Test Mühendisi** | Ekip Üyesi 5 | PyTest birim/entegrasyon testleri, Locust yük testleri, Ruff/SonarQube CI/CD kalite kapıları. |

### 6.2. Altyapı ve Lisans Maliyet Analizi

| Kalem | Tercih Edilen Teknoloji | Lisans / Altyapı Maliyeti | Neden Seçildi? |
| :--- | :--- | :--- | :--- |
| **Çalışma Zamanı** | Python 3.11 & FastAPI | 0 ₺ (Açık Kaynak) | Yüksek async I/O hızı, tip güvenliği (Pydantic), hızlı API prototipleme. |
| **Veritabanı** | PostgreSQL 16 | 0 ₺ (Açık Kaynak) | ACID garantisi, güçlü satır kilitleme (`SELECT FOR UPDATE`), RLS yeteneği. |
| **Frontend** | React 18 + TypeScript + Tailwind | 0 ₺ (Açık Kaynak) | Tip güvenliği, zengin bileşen ekosistemi, hızlı geliştirme. |
| **Konteynerizasyon** | Docker & Docker-Compose | 0 ₺ (Açık Kaynak) | "Benim makinemde çalışıyordu" sorununu önleme, izole test koşumu. |
| **Kod Kalitesi Araçları** | Ruff, SonarQube Community, Bandit | 0 ₺ (Açık Kaynak) | Hızlı linting, statik güvenlik analizi (SAST) ve test coverage ölçümü. |
| **TOPLAM MALİYET** | — | **0 ₺ (Sıfır Lisans Maliyeti)** | Proje tamamen açık kaynak ve sürdürülebilir araçlarla finanse edilmiştir. |

---

## 7. Teknik Borç (Technical Debt) ve Risk Yönetimi

1. **Bilinçli Alınan Teknik Borç:** Mock POS servisinin in-memory gecikme simülasyonu içermesi. Bu borç Faz 4'te WireMock veya entegrasyon konteyneri ile kalıcı hale getirilecektir.
2. **Engellenen Yüksek Risk:** Çok kiracılı mimaride kiracı verilerinin birbirine sızması riski; mimari seviyede her veritabanı tablosuna zorunlu `tenant_id` alanı ve repository katmanında zorunlu filtreleme eklenerek engellenmiştir.
3. **Deadlock Riski:** İki cüzdan arasında aynı anda karşılıklı transfer yapıldığında oluşabilecek kilitlenme; cüzdan ID'lerinin sıralı kilitlenmesi (`min_id, max_id`) kuralı ile mimari düzeyde çözülmüştür.
