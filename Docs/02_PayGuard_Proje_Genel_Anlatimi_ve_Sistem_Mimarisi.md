# PayGuard — Proje Genel Anlatımı, Sistem Mimarisi ve Veritabanı Tasarımı

> **Proje Adı:** **PayGuard — Çok Kiracılı (*Multi-Tenant*) B2B Bayi Cüzdanı ve Merkezi Ödeme Yönetim Sistemi**  
> **Ders:** YAZ401 Yazılım Kalite Standartları (2026–2027 Güz)  
> **Ekip Koordinatörü:** Fatih Korkmaz  
> **Bu Dosyanın Amacı:** PayGuard projesinin ne olduğunu, hangi gerçek dünya problemini çözdüğünü, kimler tarafından nasıl kullanıldığını, sistem ve veritabanı mimarisini ve 5 kişilik ekip yapısını bütüncül olarak anlatan **ana proje tanıtım dokümanıdır**.

---

## 1. PayGuard Nedir? (Yönetici Özeti)

**PayGuard**, Türkiye genelinde **50 ve üzeri şubesi, bayisi veya mağazası bulunan zincir marketlerin, perakende gruplarının ve bayilik ağlarının**; merkez ile bayiler arasındaki kurumsal bakiye tahsislerini, izinli tedarikçi/merkez ödemelerini, şube harcama yetkilerini ve gerçek zamanlı risk denetimlerini **tek bir merkezi platformdan** yönetmesini sağlayan görev-kritik (*mission-critical*) bir **B2B Kurumsal Cüzdan ve Ödeme Yönetim Sistemidir**.

Sistem **Çok Kiracılı (*Multi-Tenant*)** mimaride çalışır: Platform üzerinde birden fazla zincir şirket (*Tenant A, Tenant B...*) barınabilir; her ana şirket kendi 50+ bayisini yönetir ve **şirketler arası tam veri izolasyonu (`company_id`)** sayesinde hiçbir şirket veya bayi başka bir şirketin verisine, cüzdanına ya da hareketlerine erişemez.

---

## 2. Çözülen Gerçek Dünya Problemi

Çok şubeli zincir şirketlerde ve bayilik ağlarında operasyonel ödemelerin geleneksel banka havaleleri, elden nakit veya dağınık kurumsal kartlarla yürütülmesi beş büyük kalite ve güvenlik krizine yol açmaktadır:

1. **Yetkisiz ve Yanlış Hesaplara Para Çıkışı:** Bayi personelinin onaylanmamış üçüncü şahıs IBAN'larına veya yanlış hesaplara para göndermesi.
2. **Mükerrer (Çift) Ödeme ve Bakiye Yükleme:** İnternet kesintisi, sunucu gecikmesi veya kullanıcının "Gönder / Yükle" butonuna iki kez basması sonucunda aynı paranın cüzdana iki kez yüklenmesi veya iki kez çekilmesi.
3. **Eşzamanlılık Çakışması (*Race Condition* / Eksi Bakiye Açığı):** Aynı bayi cüzdanından aynı milisaniyede tetiklenen iki ayrı transferin, bakiyeyi aynı anda yeterli görerek hesabı eksiye düşürmesi (*çift harcama / double spending*).
4. **Kontrolsüz Limit ve İşlem Sıklığı Aşımı:** Ele geçirilmiş bir bayi hesabının veya döngüye girmiş hatalı bir işlemin dakikalar içinde art arda transferler yaparak kasa bakiyesini boşaltması.
5. **Denetim İzi (*Audit Trail*) ve Mutabakat Kaybı:** Geçmiş işlem kayıtlarının değiştirilmesi/silinmesi veya gün sonunda cüzdan bakiyesi ile muhasebe hareket toplamlarının birbirini tutmaması.

---

## 3. PayGuard'ın 6 Temel Çözüm Sütunu

PayGuard yukarıdaki beş problemi tasarımdan itibaren güvenlik ve kalite (*Security & Quality by Design*) yaklaşımıyla çözer:

1. **Çok Kiracılı Veri Ayrımı (*Multi-Tenant Isolation*):** Her oturum (`JWT`) ve her veritabanı sorgusu zorunlu `company_id` filtresinden geçer; şirketler arası veri sızıntısı mimari olarak imkansızdır.
2. **Merkez Onaylı İzinli Hesap Havuzu (*Whitelist*):** Bayiler serbest alıcı hesabı giremez; yalnızca genel merkezin önceden onaylayıp *Whitelist*'e eklediği hesaplara transfer yapabilir.
3. **Tekillik Anahtarı (*Idempotency-Key*) Koruması:** Her bakiye yükleme ve transfer isteği benzersiz bir `Idempotency-Key` (`UUID`) taşır. Aynı anahtarla gelen tekrarlı istekler veritabanında ikinci kez işlenmez; ilk işlemin sonucu güvenli biçimde döndürülür.
4. **Satır Bazlı Kilitleme (*Row-Level Locking*) ve Atomik İşlem:** Transfer sırasında gönderici ve alıcı cüzdanlar `PostgreSQL` üzerinde sabit ID sırasıyla (`ORDER BY wallet_id ASC`) **`SELECT ... FOR UPDATE`** ile kilitlenir; hem yarış koşulu (*race condition*) hem de karşılıklı kilitlenme (*deadlock*) önlenir.
5. **Kural Tabanlı Gerçek Zamanlı Risk Motoru (*Velocity & Limit Engine*):**
   - Tekil işlem limiti ve günlük toplam harcama limiti denetlenir.
   - **Sıklık (*Velocity*) Kuralı:** Bir bayi **son 10 dakika içinde $\ge 5$ başarılı işlem** yapmışsa, 6. işlem tutarı ne olursa olsun otomatik olarak reddedilir (`429 Too Many Transfers`).
   - **Çift Onay (*Maker–Checker*) ve Otomatik Karantina (*Auto-Freeze*):** Eşik üstü büyük tutarlar merkez onayına düşer; ardışık 3 kural ihlali yapan cüzdan otomatik olarak `FROZEN` durumuna alınır.
6. **Değiştirilemez Denetim İzi (*Append-Only Audit Log*) ve Gün Sonu Mutabakatı:** Hareket defteri (*ledger*) ve denetim kayıtları üzerinde `UPDATE` ve `DELETE` işlemleri kapalıdır. Hatalı işlemler silinmez, **Muhasebe Ters Kaydı (*Reversal*)** ile düzeltilir ve gün sonunda tüm cüzdan bakiyeleri hareket toplamlarıyla otomatik mutabakata sokulur.

---

## 4. Sistem Mimarisi ve Teknoloji Yığını (*Tech Stack*)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                        İSTEMCİ KATMANI (FRONTEND)                          │
│         React 18 + TypeScript + TailwindCSS (Merkez & Bayi Panelleri)      │
│   • Otomatik Idempotency-Key (UUID) Üretimi   • Rol Bazlı Ekran Koruması   │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │ HTTPS / REST JSON (JWT + Idempotency-Key)
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                      UYGULAMA KATMANI (BACKEND API)                        │
│                      Python 3.11 + FastAPI + Pydantic                      │
├────────────────────────────────────────────────────────────────────────────┤
│ 1. Güvenlik & Multi-Tenant Middleware (JWT Doğrulama + company_id Filtresi)│
│ 2. Pydantic Şema & Sınır Doğrulama Katmanı (Savunmacı Programlama)         │
│ 3. Kural Tabanlı Risk Motoru (Limit + Son 10 Dk ≥ 5 İşlem Velocity Kuralı) │
│ 4. Atomik Cüzdan & Transfer Servisi (Idempotency + Sıralı FOR UPDATE Kilit)│
│ 5. Raporlama, Append-Only Audit Log ve Gün Sonu Mutabakat Servisi          │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │ SQLAlchemy / AsyncPG (ACID Transaction)
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                        VERİ KATMANI (DATABASE)                             │
│                        PostgreSQL 16 (Docker Container)                    │
│  • UNIQUE (company_id, idempotency_key)   • CHECK (balance >= 0)           │
│  • Bileşik İndeks: (dealer_id, created_at, status)   • Append-Only Ledger  │
└────────────────────────────────────────────────────────────────────────────┘
```

### Teknoloji Seçimlerinin Kalite Standartları (McCall) Gerekçesi
| Katman | Seçilen Teknoloji | Sağladığı McCall / Genişletilmiş Kalite Faktörü ve Mühendislik Nedeni |
| :--- | :--- | :--- |
| **Frontend** | `React` + `TypeScript` | **Yeniden Kullanılabilirlik (*Reusability*):** 50 bayi ekranında ortak cüzdan, tablo ve filtre bileşenleri.<br>**Doğrulanabilirlik (*Verifiability*) & Bakım Yapılabilirlik:** Statik tip güvenliği ile tutar ve yetki hatalarını derleme anında yakalama. |
| **Backend** | `Python` + `FastAPI` | **Bütünlük (*Integrity*) & Savunmacı Programlama:** `Pydantic` ile sıfır/negatif tutar ve şema dışı girdileri uç noktada reddetme.<br>**Birlikte Çalışabilirlik (*Interoperability*) & Test Edilebilirlik:** Otomatik `OpenAPI/Swagger` şeması.<br>**Verimlilik (*Efficiency*):** Yüksek asenkron G/Ç başarımı (`< 100 ms` risk kontrolü). |
| **Veritabanı** | `PostgreSQL` | **Doğruluk (*Correctness*) & Güvenilirlik (*Reliability*):** Tam ACID işlem bütünlüğü, `SELECT ... FOR UPDATE` satır kilidi, `CHECK (balance >= 0)` kısıtı ve `company_id` çok kiracılı veri ayrımı. |
| **Altyapı & Süreç** | `Docker` + `GitHub` + `Kanban` | **Taşınabilirlik (*Portability*):** Tüm ekipte birebir aynı konteyner ortamı.<br>**Yapılandırma Yönetimi & Shift-Left:** `Kanban` panosundaki **`İncelemede`** sütununda zorunlu PR akran incelemesi (*Peer Review*). |

---

## 5. Çekirdek Veritabanı Şeması (9 Ana Tablo)

Uygulamanın veri bütünlüğünü sağlayan `PostgreSQL` tablo mimarisi:

1. **`companies` (Kiracı Şirketler):** `id`, `name`, `tax_number`, `status (ACTIVE/SUSPENDED)`, `created_at`.
2. **`dealers` (Bayiler / Şubeler):** `id`, `company_id (FK)`, `dealer_code`, `name`, `region`, `status (ACTIVE/FROZEN)`, `created_at`. *(Kısıt: `UNIQUE(company_id, dealer_code)`)*
3. **`users` (Kullanıcılar):** `id`, `company_id (FK)`, `dealer_id (FK, nullable)`, `email`, `password_hash`, `role (HQ_ADMIN, RISK_ADMIN, AUDITOR, DEALER_MANAGER, DEALER_OPERATOR)`, `failed_login_count`, `locked_until`.
4. **`wallets` (Bayi ve Merkez Cüzdanları):** `id`, `company_id (FK)`, `dealer_id (FK)`, `balance NUMERIC(18,2) NOT NULL DEFAULT 0.00`, `reserved_balance NUMERIC(18,2) NOT NULL DEFAULT 0.00`, `currency ('TRY')`, `status (ACTIVE/FROZEN)`, `updated_at`. *(Savunmacı Kısıt: `CHECK (balance >= 0 AND reserved_balance >= 0)`)*
5. **`whitelisted_accounts` (İzinli Alıcı Hesap Havuzu):** `id`, `company_id (FK)`, `dealer_id (FK)`, `target_wallet_id (FK)`, `alias_name`, `approved_by_user_id`, `is_active`.
6. **`transfers` (B2B Transfer ve Yükleme İşlemleri):** `id`, `company_id (FK)`, `idempotency_key UUID`, `type (TOPUP, B2B_TRANSFER, BATCH_TOPUP, REVERSAL)`, `sender_wallet_id`, `receiver_wallet_id`, `amount NUMERIC(18,2) CHECK (amount > 0)`, `status (SUCCESS, PENDING_APPROVAL, RISK_REJECTED, REJECTED, FAILED)`, `rejection_reason`, `initiated_by`, `approved_by`, `created_at`. *(Kısıt: `UNIQUE(company_id, idempotency_key)`)*
7. **`ledger_entries` (Değiştirilemez Muhasebe Hareket Defteri):** `id`, `company_id (FK)`, `wallet_id (FK)`, `transfer_id (FK)`, `direction (CREDIT / DEBIT)`, `amount NUMERIC(18,2)`, `balance_before`, `balance_after`, `reference_reversal_id`, `created_at`. *(Tablo üzerinde `UPDATE` ve `DELETE` tetikleyici/yetki ile yasaklanmıştır!)*
8. **`risk_rules` (Parametrik Risk ve Limit Kuralları):** `id`, `company_id (FK)`, `dealer_id (FK, nullable)`, `max_single_amount`, `max_daily_amount`, `maker_checker_threshold`, `velocity_window_minutes (DEFAULT 10)`, `velocity_max_tx_count (DEFAULT 5)`, `auto_freeze_violation_Limit (DEFAULT 3)`, `updated_at`.
9. **`audit_logs` (Silinemez Denetim İzi):** `id`, `company_id (FK)`, `actor_user_id`, `action_type`, `entity_type`, `entity_id`, `ip_address`, `payload_json`, `prev_hash`, `record_hash`, `created_at`.

---

## 6. Ekip Görev Dağılımı ve Modül Sahipliği (5 Kişilik İç Anlaşma)

| Ekip Üyesi | Üstlendiği Modül ve Rol | Sorumlu Olduğu Use Case'ler |
| :--- | :--- | :--- |
| **1. Fatih Korkmaz** *(Ekip Koordinatörü)* | **Modül 1:** Kapsam Yönetimi, Kurumsal Kimlik Doğrulama (*JWT + RBAC*), Bayi Hesap/Yetki Sınırları, *Whitelist* ve **Şirketler Arası Veri Ayrımı (`company_id` İzolasyonu)** | `UC-01`, `UC-02`, `UC-03` |
| **2. Ekip Üyesi (Kişi 2)** | **Modül 2:** Çekirdek Veri Modeli, **`Idempotency-Key` Kontrollü Bakiye Yükleme**, 50 Bayiye Toplu Bakiye Dağıtımı (*Batch*) ve Muhasebe Ters Kaydı (*Reversal*) | `UC-04`, `UC-05`, `UC-06` |
| **3. Ekip Üyesi (Kişi 3)** | **Modül 3:** Kontrollü B2B Transfer Motoru, **Sıralı Satır Kilitleme (`SELECT FOR UPDATE`)**, Çift Onay (*Maker–Checker*) ve Ağ Kesintisi Güvenli Tekrar (*Safe Retry*) | `UC-07`, `UC-08`, `UC-09` |
| **4. Ekip Üyesi (Kişi 4)** | **Modül 4:** Kanban Süreç Yönetimi, Kabul Kriterleri, **Kural Tabanlı Risk Motoru (*Son 10 Dk $\ge 5$ İşlem Reddi* + Limitler)** ve Otomatik Cüzdan Dondurma (*Auto-Freeze*) | `UC-10`, `UC-11`, `UC-12` |
| **5. Ekip Üyesi (Kişi 5)** | **Modül 5:** Zaman Planı, **Tarih/Durum Filtreli Sayfalı (*Paginated*) Hareket Raporlama**, Değiştirilemez Denetim İzi (*Audit Trail*) ve Gün Sonu Mutabakatı | `UC-13`, `UC-14` |
