# PayGuard — Uygulama Özellikleri, 14 Use Case Spesifikasyonu, Ekranlar ve Teknik İsterler

> **Bu Dosyanın Amacı:** PayGuard uygulamasında **hangi özelliklerin yer alacağını**, her bir özelliğin **adım adım nasıl çalışacağını**, iş kurallarını, hata/istisna durumlarını, API uç noktalarını ve kullanıcı arayüzü ekranlarını geliştirirmeye hazır şekilde netleştiren **uygulama spesifikasyon dokümanıdır**.

---

## 1. Uygulamadaki Kullanıcı Rolleri ve Yetki Matrisi (RBAC)

Uygulamada her kullanıcı bir şirkete (`company_id`) bağlıdır ve aşağıdaki **5 rolden** birine sahiptir:

| Rol Kodu | Rol Adı | Yetki Kapsamı (Neleri Yapabilir / Görebilir?) |
| :--- | :--- | :--- |
| `HQ_ADMIN` | **Merkez Finans Yöneticisi** | Şirketin tüm 50+ bayisini görüntüler; yeni bayi cüzdanı açar/dondurur (`UC-02`); bayiler için izinli alıcı hesapları (*Whitelist*) tanımlar (`UC-03`); tekil/toplu bakiye yükler (`UC-04, UC-05`); ters kayıt (*Reversal*) yapar (`UC-06`); eşik üstü transferleri onaylar/reddeder (`UC-08`); tüm şirket raporlarını alır (`UC-13`). |
| `RISK_ADMIN` | **Merkez Risk ve Uyum Yöneticisi** | Şirket ve bayi bazlı risk kurallarını (*tekil limit, günlük limit, son 10 dk $\ge 5$ işlem sıklık eşiği*) kod değiştirmeden günceller (`UC-12`); risk nedeniyle otomatik dondurulan cüzdanları inceler ve kilidini açar. |
| `AUDITOR` | **İç Denetçi (Salt Okunur)** | Para hareketi başlatamaz; yalnızca tüm hareket raporlarını (`UC-13`), değiştirilemez denetim izini (*Audit Log*) ve gün sonu bakiye–defter mutabakat sonuçlarını (`UC-14`) inceler. |
| `DEALER_MANAGER` | **Bayi / Mağaza Yöneticisi** | Yalnızca kendi bayisinin (`dealer_id`) cüzdanını ve hareketlerini görür; kendi bayisinin *Whitelist* havuzundaki izinli hesaplara B2B transfer başlatır (`UC-07, UC-08`). *Whitelist*'e kendi başına hesap ekleyemez! |
| `DEALER_OPERATOR` | **Bayi Kasiyeri / Operatörü** | Yalnızca kendi bayisinin güncel bakiyesini, son hareketlerini ve bekleyen işlem durumlarını görüntüler; düşük limitli izinli ödemeleri başlatabilir. |

---

## 2. Uygulamada Yer Alacak 6 Temel Ekran (Frontend Arayüz Yapısı)

1. **Ekran 1 — Kurumsal Giriş Ekranı (`/login`):**
   - Şirket Kodu (*Tenant Code*), Kurumsal E-posta ve Parola girişi.
   - 5 ardışık hatalı girişte 15 dakika hesap kilitleme uyarısı.
2. **Ekran 2 — Merkez Finans Komuta Paneli (`/hq/dashboard`):**
   - Şirkete bağlı 50 bayinin toplam bakiyesi, aktif/dondurulmuş bayi sayısı, gün içi başarılı transfer hacmi ve **Risk Motoru tarafından engellenen işlemlerin canlı uyarı kartları**.
   - **Onay Bekleyen İşlemler (*Maker–Checker*)** listesi (`Onayla` / `Reddet` butonları).
3. **Ekran 3 — Bayi Cüzdanları, Whitelist ve Bakiye Yükleme Ekranı (`/hq/dealers`):**
   - 50 bayinin listesi, anlık `Kullanılabilir Bakiye` ve `Bloke (Reserved) Bakiye` sütunları, tek tıkla **`Cüzdanı Dondur (FROZEN)` / `Aktifleştir`** anahtarı.
   - **Tekil Bakiye Yükleme Modalı** (otomatik `Idempotency-Key` üreten form) ve **Toplu Bakiye Dağıtım (CSV/Tablo) Modalı**.
   - Bayinin **İzinli Alıcı Hesaplarını (*Whitelist*)** ekleme/çıkarma sekmesi.
4. **Ekran 4 — Bayi Kontrollü B2B Transfer Ekranı (`/dealer/transfer`):**
   - Bayinin kendi cüzdan bakiyesi, kalan günlük harcama limiti ve son 10 dakikadaki işlem sayacı (`Örn: Son 10 dk içinde 3/5 işlem hakkı kullanıldı`).
   - Alıcı seçimi: Serbest metin kutusu yoktur; yalnızca merkezin tanımladığı **İzinli Alıcı Hesaplar (*Whitelist*)** açılır listesinden (*dropdown*) seçilebilir!
   - Tutar, açıklama ve çift tıklamayı önleyen `Idempotency-Key` korumalı **"Transferi Başlat"** butonu.
5. **Ekran 5 — Kural Tabanlı Risk Politikası Yönetim Ekranı (`/hq/risk-rules`):**
   - Tekil işlem tavanı (örn. `100.000 ₺`), çift onay eşiği (örn. `50.000 ₺`), günlük kümülatif limit (örn. `250.000 ₺`), **Sıklık Penceresi (`10 Dakika`) ve Maksimum Başarılı İşlem Sayısı (`5 İşlem`)** parametrelerini canlı güncelleme formu.
6. **Ekran 6 — Filtreli Hareket Raporlama, Denetim İzi ve Gün Sonu Mutabakat Ekranı (`/reports`):**
   - **Filtre Çubuğu:** Başlangıç–Bitiş Tarihi, İşlem Durumu (`SUCCESS`, `RISK_REJECTED`, `PENDING_APPROVAL`, `FAILED`), Bayi Seçimi ve İşlem Türü (`TOPUP`, `B2B_TRANSFER`, `REVERSAL`).
   - Sayfalı (*Paginated*) hareket tablosu + **"Gün Sonu Bakiye–Defter Mutabakatını Çalıştır"** doğrulama rozeti (`RECONCILED_OK: %0 Sapma`).

---

## 3. Uygulamanın 14 Use Case'i ve Netleştirilmiş Çalışma Kuralları (`UC-01` – `UC-14`)

---

### 🔹 MODÜL 1: Kimlik, Yetki ve Çok Kiracılı (*Multi-Tenant*) İzolasyon *(Fatih Korkmaz)*

#### UC-01: Çok Kiracılı Kurumsal Giriş, RBAC ve Şirketler Arası Veri Ayrımı
- **API Uç Noktası:** `POST /api/v1/auth/login`
- **Nasıl Çalışır?**
  1. Kullanıcı `company_code`, `email` ve `password` gönderir.
  2. Sistem kullanıcıyı doğrular; içine `user_id`, `company_id`, `dealer_id` ve `role` gömülü `HMAC-SHA256` imzalı bir `JWT` üretir.
  3. Backend'deki `TenantIsolationMiddleware`, gelen her isteğin `JWT` içindeki `company_id` değerini okur ve tüm veritabanı sorgularına `WHERE company_id = :current_company_id` şartını zorunlu olarak ekler.
- **İstisna ve Güvenlik Kuralı:**
  - Şirket A'daki bir kullanıcı URL veya JSON gövdesine Şirket B'ye ait bir `wallet_id` veya `dealer_id` yazarsa sistem veriyi getirmeyi reddeder, `403 Forbidden (Cross-Tenant Access Denied)` döner ve `audit_logs` tablosuna kritik ihlal kaydı yazar.
- **Nicel Kabul Kriteri:** Şirketler arası yetkisiz veri okuma/yazma başarı oranı **%0**'dır.

#### UC-02: Merkez Tarafından Yeni Bayi/Mağaza Cüzdanı Açılışı ve Hesap Dondurma
- **API Uç Noktaları:** `POST /api/v1/dealers` ve `PATCH /api/v1/dealers/{dealer_id}/status`
- **Nasıl Çalışır?**
  1. `HQ_ADMIN` yeni bayinin kodunu, adını ve bölgesini girer.
  2. Sistem tek bir transaction içinde hem `dealers` kaydını hem de başlangıç bakiyesi `0.00 ₺` olan izole `wallets` kaydını oluşturur.
  3. Yönetici şüpheli durumda bayinin durumunu `FROZEN` yaptığında, o bayiden gelen tüm para çıkış istekleri bakiye kontrolüne bile girmeden `423 Locked` ile reddedilir.
- **Nicel Kabul Kriteri:** Dondurma işlemi **< 300 ms** içinde devreye girer ve `FROZEN` cüzdandan para çıkış oranı **%0** olur.

#### UC-03: Bayi İçin İzin Verilen Alıcı Hesaplar (*Whitelist*) Yönetimi
- **API Uç Noktası:** `POST /api/v1/dealers/{dealer_id}/whitelist`
- **Nasıl Çalışır?**
  1. Yalnızca `HQ_ADMIN` bir bayinin para gönderebileceği hedef cüzdanları/hesapları bayinin *Whitelist* tablosuna ekleyebilir veya pasife alabilir.
  2. Bayi ekranındaki alıcı listesi yalnızca `is_active = true` olan bu kayıtları getirir.
- **Nicel Kabul Kriteri:** *Whitelist* dışındaki bir hesaba API üzerinden dahi transfer başlatılamaz (**%100 engelleme**).

---

### 🔹 MODÜL 2: Merkezi Bakiye Yükleme, Toplu Dağıtım ve Ters Kayıt *(Kişi 2)*

#### UC-04: Tekillik Anahtarı (`Idempotency-Key`) Kontrollü Tekil Bayi Bakiye Yükleme
- **API Uç Noktası:** `POST /api/v1/wallets/{wallet_id}/topup` *(Header: `Idempotency-Key: <UUID>`)*
- **Nasıl Çalışır?**
  1. İstemci her yükleme işlemi için benzersiz bir `UUID` üretip `Idempotency-Key` başlığıyla gönderir.
  2. Sistem `transfers` tablosunda `(company_id, idempotency_key)` çiftini kontrol eder:
     - **İlk kez geliyorsa:** Cüzdan satırı kilitlenir, `balance = balance + amount` yapılır, `ledger_entries` tablosuna `CREDIT` satırı eklenir ve sonuç kaydedilir.
     - **Daha önce işlenmişse (Çift tıklama / Ağ tekrarı):** Bakiye **ikinci kez artırılmaz**; ilk işlemin kaydedilmiş yanıtı `200 OK (Idempotent Replay)` olarak aynen döndürülür.
- **Nicel Kabul Kriteri:** Aynı anahtarla gönderilen 1.000 paralel istekte mükerrer bakiye kaydı **%0**'dır.

#### UC-05: 50 Bayiye Toplu Bakiye Dağıtımı (*Batch Allocation*) ve Atomik `ROLLBACK`
- **API Uç Noktası:** `POST /api/v1/wallets/batch-topup`
- **Nasıl Çalışır?**
  1. Merkez yöneticisi 50 bayinin bütçe dağılım listesini gönderir.
  2. Sistem tüm satırları tek bir `PostgreSQL` transaction bloğu içinde işler.
  3. **Atomiklik Kuralı:** 50 bayiden tek bir tanesi bile `FROZEN`/geçersiz çıkarsa veya merkez havuz bakiyesi toplam tutara yetmezse **tüm işlem `ROLLBACK` edilir**; hiçbir bayiye yarım yükleme yapılmaz.
- **Nicel Kabul Kriteri:** 50 bayilik toplu dağıtım **< 1.5 saniyede** tamamlanır ve kısmi hata/tutarsızlık oranı **%0** olur.

#### UC-06: Geçmişi Silmeden Muhasebe Ters Kaydı (*Reversal*) ile Hatalı Bakiye Düzeltme
- **API Uç Noktası:** `POST /api/v1/transfers/{transfer_id}/reverse`
- **Nasıl Çalışır?**
  1. Yanlış tutarla yapılan bir yükleme düzeltilmek istendiğinde sistem eski `ledger_entries` satırını **asla silmez veya güncellemez**.
  2. Orijinal işleme referans veren yeni bir `REVERSAL` (`DEBIT`) hareket satırı ekleyerek cüzdan bakiyesini düşürür.
  3. Aynı işlem için ikinci kez ters kayıt istenirse `409 Conflict (Already Reversed)` döner.
- **Nicel Kabul Kriteri:** Geçmiş kayıt bütünlüğü %100 korunarak bakiye düzeltilir.

---

### 🔹 MODÜL 3: Kontrollü B2B Transfer, Çift Onay ve Eşzamanlılık *(Kişi 3)*

#### UC-07: İzinli Hesaplar Arası Eşzamanlılık Korumalı (`SELECT ... FOR UPDATE`) Atomik Transfer
- **API Uç Noktası:** `POST /api/v1/transfers` *(Header: `Idempotency-Key: <UUID>`)*
- **Nasıl Çalışır?**
  1. `Idempotency-Key` kontrol edilir.
  2. Alıcı cüzdanın gönderici bayinin *Whitelist* listesinde olduğu doğrulanır (`UC-03`).
  3. Transfer isteği Risk Kural Motorundan (`UC-10` ve `UC-11`) geçirilir.
  4. Veritabanı transaction'ı başlatılır. **Deadlock (Karşılıklı Kilitlenme) Önleme Kuralı:** Gönderici ve alıcı cüzdan ID'leri küçükten büyüğe sıralanarak (`ORDER BY wallet_id ASC`) **`SELECT ... FOR UPDATE`** ile kilitlenir.
  5. Gönderici bakiyesi `>= amount` ise göndericiden düşülür (`DEBIT`), alıcıya eklenir (`CREDIT`), her iki cüzdan için `ledger_entries` ve `audit_logs` yazılır, işlem `COMMIT` edilir.
- **İstisna Kuralı:** `10.000 ₺` bakiyeli cüzdandan aynı milisaniyede iki adet `8.000 ₺` çekim gelirse, satır kilidi sayesinde ikincisi birincinin bitmesini bekler; bakiye `2.000 ₺` kaldığı için ikinci işlem `400 Insufficient Balance` ile reddedilir.
- **Nicel Kabul Kriteri:** Eşzamanlı yarış testlerinde negatif bakiye ve bakiye kaybı oranı **%0**'dır.

#### UC-08: Eşik Üstü Yüksek Tutarlı Transferlerde Çift Onay (*Maker–Checker*) Akışı
- **API Uç Noktası:** `POST /api/v1/transfers/{transfer_id}/approve` veya `/reject`
- **Nasıl Çalışır?**
  1. Transfer tutarı şirketin doğrudan transfer eşiğini (örn. `50.000 ₺`) aşıyorsa para alıcıya hemen geçmez.
  2. Tutar gönderici cüzdanda `balance`'tan düşülüp `reserved_balance` (*Bloke Bakiye*) alanına alınır ve işlem `PENDING_APPROVAL` durumuna geçer.
  3. `HQ_ADMIN` onaylarsa (`approve`) bloke bakiye alıcıya aktarılır; reddederse (`reject`) bloke bakiye göndericinin kullanılabilir bakiyesine geri iade edilir. İşlemi başlatan ile onaylayan aynı kullanıcı olamaz.
- **Nicel Kabul Kriteri:** Eşik üstü hiçbir transfer tek kişinin onayıyla gerçekleşemez (**%100 çift onay uyumu**).

#### UC-09: Ağ Kesintisi ve Zaman Aşımı Sonrası Güvenli Durum Sorgulama (*Safe Retry*)
- **API Uç Noktası:** `GET /api/v1/transfers/by-key/{idempotency_key}`
- **Nasıl Çalışır?**
  1. Transfer sırasında bağlantı koparsa istemci yeni bir anahtar üretmeden aynı `Idempotency-Key` ile durumu sorgular veya isteği tekrarlar.
  2. Sistem işlemin ne durumda olduğunu (`SUCCESS`, `RISK_REJECTED` veya halen işleniyor `409 Processing`) güvenli şekilde döner.
- **Nicel Kabul Kriteri:** Ağ kopması senaryolarında mükerrer çekim oranı **%0**'dır.

---

### 🔹 MODÜL 4: Kural Tabanlı Risk Motoru ve Otomatik Karantina *(Kişi 4)*

#### UC-10: Sıklık (*Velocity*) Kuralı — Son 10 Dakikada $\ge 5$ Başarılı İşlemde Otomatik Ret
- **Çalışma Mekanizması (Defterdeki Temel Risk Kuralı):**
  1. Her transfer öncesinde Risk Motoru şu indeksli sorguyu çalıştırır:
     ```sql
     SELECT COUNT(*) FROM transfers
     WHERE company_id = :cid AND sender_wallet_id = :wid
       AND status = 'SUCCESS'
       AND created_at >= (NOW() - INTERVAL '10 minutes');
     ```
  2. Sonuç `< 5` ise transfere izin verilir (1., 2., 3., 4. ve 5. işlemler geçer).
  3. Sonuç `>= 5` ise (yani son 10 dakikada 5 başarılı işlem tamamlanmışsa), **6. işlem denemesi tutarı `1 ₺` bile olsa otomatik olarak reddedilir (`429 Too Many Transfers — Velocity Rule Triggered`)**, işlem `RISK_REJECTED` olarak kaydedilir ve merkez paneline alarm düşer.
- **Nicel Kabul Kriteri:** Kural denetimi **< 100 ms** içinde tamamlanır ve 6. işlemin engellenme doğruluğu **%100**'dür.

#### UC-11: Bayi Tekil İşlem Tavanı ve Günlük Kümülatif Harcama Limiti Denetimi
- **Çalışma Mekanizması:**
  1. Transfer tutarı bayinin `max_single_amount` (örn. `100.000 ₺`) değerini aşıyorsa `403 Single Limit Exceeded` ile reddedilir.
  2. Bayinin o gün (`00:00`'dan itibaren) yaptığı başarılı + onay bekleyen transferlerin toplamı ile yeni tutarın toplamı `max_daily_amount` (örn. `250.000 ₺`) değerini aşıyorsa `403 Daily Limit Exceeded` ile reddedilir.
- **Nicel Kabul Kriteri:** Limit aşımı denemelerinin **%100'ü** bakiyeye dokunulmadan durdurulur.

#### UC-12: Dinamik Risk Kuralı Güncelleme ve Ardışık İhlalde Otomatik Cüzdan Dondurma (*Auto-Freeze*)
- **API Uç Noktası:** `PUT /api/v1/risk-rules`
- **Çalışma Mekanizması:**
  1. `RISK_ADMIN` sıklık penceresini (`10 dk`), işlem adedini (`5`) veya tutar limitlerini kod derlemeden güncelleyebilir (*Esneklik / Flexibility*).
  2. Bir bayi cüzdanı 30 dakika içinde ardışık **3 kez** risk veya whitelist reddi (`RISK_REJECTED`) alırsa sistem ele geçirilmiş hesap şüphesiyle cüzdanı otomatik olarak `FROZEN` karantinasına alır.
- **Nicel Kabul Kriteri:** Kural güncellemesi **0 saniye kesintiyle** devreye girer; 3 ardışık ihlalde otomatik karantina **%100** tetiklenir.

---

### 🔹 MODÜL 5: Değiştirilemez Denetim İzi, Filtreli Raporlama ve Mutabakat *(Kişi 5)*

#### UC-13: Tarih, Durum, Bayi ve İşlem Türü Filtreli Sayfalı (*Paginated*) Hareket Raporlama
- **API Uç Noktası:** `GET /api/v1/reports/transactions?start_date=...&end_date=...&status=...&dealer_id=...&page=1&size=50`
- **Çalışma Mekanizması:**
  1. Yönetici veya denetçi tarih aralığı, durum (`SUCCESS`, `RISK_REJECTED`, `PENDING_APPROVAL`), bayi ve işlem türü filtreleriyle sorgulama yapar.
  2. Sistem bileşik indeks üzerinden sonuçları sayfalı olarak ve dönem içi toplam giriş/çıkış/ret istatistikleriyle birlikte döner.
- **Nicel Kabul Kriteri:** 50 bayinin 100.000 satırlık hareket verisinde sayfa yanıt süresi **< 2 saniyedir**.

#### UC-14: Değiştirilemez Denetim İzi (*Append-Only Audit Trail*) ve Gün Sonu Bakiye Mutabakatı
- **API Uç Noktası:** `POST /api/v1/reports/reconcile`
- **Çalışma Mekanizması:**
  1. `ledger_entries` ve `audit_logs` tablolarında `UPDATE` ve `DELETE` işlemleri veritabanı tetikleyicisi (*trigger*) ile engellenmiştir; her denetim kaydı bir önceki kaydın `SHA-256` özetini (`prev_hash`) tutarak zincir bütünlüğünü korur.
  2. Gün sonu mutabakat servisi her cüzdan için şu eşitliği denetler:
     $$\text{Cüzdan Güncel Bakiyesi} + \text{Bloke Bakiye} \stackrel{?}{=} \sum \text{CREDIT Hareketleri} - \sum \text{DEBIT Hareketleri}$$
  3. `0.01 ₺` dahi fark çıkarsa ilgili cüzdan otomatik dondurulur ve `CRITICAL_LEDGER_MISMATCH` alarmı üretilir.
- **Nicel Kabul Kriteri:** Kayıt silme/değiştirme başarısı **%0**, bakiye–defter mutabakat doğruluğu **%100**'dür.
