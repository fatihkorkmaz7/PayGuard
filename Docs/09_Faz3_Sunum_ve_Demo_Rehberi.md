# PayGuard — Faz 3 Sunum, Arayüz Odaklı Canlı Demo ve Genel Proje Rehberi

> **Ders:** YAZ401 Yazılım Kalite Standartları (SQA)  
> **Öğretim Elemanı:** Dr. Öğr. Üyesi Selami Bağrıyanık  
> **Odak:** Faz 3 (Kalite Odaklı Tasarım, Kod Gözden Geçirme, İlk Sürüm Taslak Demo ve DIR v2) + Tüm Fazların ve Genel İsterlerin Bütünleşik Özeti  
> **Çekirdek Proje Ekibi:** Fatih Korkmaz (`SUPER_ADMIN`), Emre İleri (`RISK_ADMIN`), Ömer Faruk Karageriş (`AUDITOR`), Yusuf Dünya (`DEALER_MANAGER`), Yusuf Aykut (`DEALER_OPERATOR`)

---

## 🎯 Hocanın Duymak ve Görmek İstediği Ana Mesaj

> *"PayGuard'ı geliştirirken yalnızca çalışan ekranlar üretmedik; derste işlediğimiz **'Ama... Sendromu'**na düşmemek için **Paydaş Buzdağı (Iceberg)** modelindeki su üstü ve su altı kalite faktörlerini, **Security-by-Design** ilkelerini ve **4 Seviyeli Kalite Kapılarını** doğrudan koda ve arayüze yansıttık. Şimdi bunları hem kendi arayüzümüzden canlı örneklerle hem de kod gözden geçirme bulgularımızla göstereceğiz."*

---

## 1. Projenin Büyük Resmi: 5 Faz ve Genel İsterlerde Neredeyiz?

Sunumun ilk 30 saniyesinde projenin tüm fazlara nasıl oturduğunu göstermek hocada çok güçlü bir hakimiyet izlenimi bırakır:

| Faz | Resmi İster Özeti | PayGuard'daki Durumumuz |
| :--- | :--- | :--- |
| **Faz 1 (%5)** | Ekip görev dağılımı, Tech Stack, Scrum/Kanban süreci, 14 yapılandırılmış Use Case (`UC-01`–`UC-14`). | ✅ Tamamlandı (FastAPI + PostgreSQL + React 18/TS, 5 modül sahipliği). |
| **Faz 2 (%5)** | McCall nicel kalite faktörleri (**İç Kontrat**), **Ertelenen Kalite Faktörleri Matrisi**, **4 Seviyeli Kalite Kapıları**, Sınır/Tetikleyici Test Planı, **Security-by-Design (STRIDE + Galin RYE)**, DIR taslağı. | ✅ Tamamlandı ve Faz 3'te iyileştirilerek koda bağlandı. |
| **Faz 3 (%10) — BUGÜN** | Faz 2 iyileştirmeleri, mimari/tasarım kararları, uygulama kodlaması, **Peer Review / Code Inspection** kusur bulguları, **canlı taslak demo**, zorluklar ve güncellenmiş **DIR v2**. | 🔥 **Canlı arayüz + backend + 8/8 `pytest` testiyle hazır.** |
| **Faz 4 (%10)** | Beyaz/Kara Kutu & UAT testleri, **McCabe Döngüsel Karmaşıklık (`< 10`)**, Deployment & Smoke Test. | 🔜 Sonraki aşama (Radon CC ölçümü ve genişletilmiş test paketi). |
| **Faz 5** | Maks. 20 sayfa nihai rapor, canlı final demosu, öğrenilen dersler ve açık GitHub repo / çalıştırma kılavuzu. | 🔜 Kademeli olarak dokümante ediliyor (`docs/`). |

* **Genel İster Hatırlatması (Sözel Vurgu):** Projemiz tamamen özgün üretimdir; GitHub reposu açık, `docker compose` / tek komut kurulum ve örnek kullanıcılarla anında çalıştırılabilir durumdadır.

---

## 2. Faz 2'den Faz 3'e İyileştirmeler ve Ertelenen Faktörler (Alt Çıktı i)

1. **Sözel Hedeflerin Nicel İç Kontrata Dönüşmesi:**
   - *"Sistem tutarlı olsun"* yerine: Eşzamanlı işlemlerde **%0 lost update**, **%0 negatif bakiye** (`SELECT FOR UPDATE` + `CHECK balance >= 0`), **%0.00 mutabakat sapması** ve **< 100 ms risk motoru yanıtı**.
2. **Shift-Left Kalite Kapıları (Doğrulama Hunisi):**
   - Yapay zekâ çağında darboğaz kod yazmak değil **doğrulamaktır**. Bu yüzden `Ruff` (linter), `Bandit` (SAST güvenlik taraması) ve `tsc` tip kontrolünü daha test aşamasına gelmeden kodlama anına çektik.
3. **Bilinçli Ertelenen Kalite Faktörleri (Bileşik Kaplar Dengesi):**
   - *Çok Bölgeli (Multi-Region) Aktif-Aktif DB:* **Tetikleyici:** 500+ aktif bayi veya 100+ TPS.
   - *Soğuk Arşiv Veri Deposu:* **Tetikleyici:** `audit_logs` aylık 10 milyon satırı aştığında.
   - *Gerçek Banka EFT/FAST (ISO 20022):* **Tetikleyici:** Kurumsal pilot müşteri aşaması.

---

## 3. Arayüzden Canlı Örneklerle Mimari & Kalite Kararlarının Anlatımı (Alt Çıktı ii + Demo)

Sunumda slayttan teorik anlatmak yerine **doğrudan kendi arayüzünüzü açıp** her ekranda hangi kalite faktörünün ve mimari kararın çalıştığını şu sırayla gösterin:

### Ekran 1: Açılış Sayfası (`/`, `/guvenlik`) ve Giriş Ekranı (`/login`, `/verify-2fa`)
* **Ne Göstereceksiniz?**
  - `/login` ekranındaki **tek tıkla rol seçme kartlarını** gösterin. Önce **Fatih Korkmaz (`SUPER_ADMIN`)** ile girip tüm menüleri ve **açılıp kapanabilen sol paneli (Collapsible Sidebar)** gösterin; ardından **Yusuf Aykut (`DEALER_OPERATOR`)** ile girip menünün yetkiye göre otomatik daraldığını gösterin.
* **Hocaya Söyleyeceğiniz Ders Terimleri:**
  - *"Burada **Security-by-Design** ve **Multi-Tenant İzolasyon (Integrity)** çalışıyor. Şirket kimliği (`company_id`) istemciden parametre olarak alınmaz; imzalı JWT token içinden okunur. Başka şirketin verisine erişmeye çalışan bir IDOR denemesi veritabanına ulaşmadan `403 Forbidden` ile kesilir. Ayrıca 5 hatalı girişte hesap kilitleme ve `/verify-2fa` ekranı ile **Authentication** güvenliği sağlanır."*

### Ekran 2: Yönetici Özeti (`/dashboard`) ve Bayiler / Whitelist (`/dealers`)
* **Ne Göstereceksiniz?**
  - `/dashboard` üzerinde canlı KPI kartlarını ve son işlemler tablosundaki tüm finansal durum rozetlerini (`SUCCESS`, `PENDING_APPROVAL`, `RISK_REJECTED`, `REJECTED`, `FAILED`) gösterin.
  - `/dealers` ekranına geçip **50 gerçekçi bayiyi**, **Aktif / Dondurulmuş (`FROZEN`)** filtresini ve sağ paneldeki **İzinli Alıcı Listesini (Whitelist)** gösterin.
* **Hocaya Söyleyeceğiniz Ders Terimleri:**
  - *"Bu ekranlar McCall modelindeki **Usability (Kullanılabilirlik)** ve **Integrity (Bütünlük)** faktörlerinin birleşimidir. Galin **RYE (Önleme – Erken Tespit – Çözüm)** yaklaşımının **Önleme** ayağı olarak, bayilerin serbest IBAN'a para kaçırmasını baştan tasarımdan kaldırdık; yalnızca merkez onaylı Whitelist hesaplarına izin veriyoruz."*

### Ekran 3: B2B Transfer Ekranı (`/transfers/new`) — *Sistemin Kalbi*
* **Ne Göstereceksiniz?**
  - Alıcı seçiminin serbest metin değil, sadece **Whitelist açılır listesi** olduğunu gösterin.
  - Tutara **50.000 TL üzeri** (ör. `65.000 TL`) yazın; ekranda anında beliren **sarı Maker-Checker uyarı kutusunu** ve güvenlik kontrol listesini gösterin. Transferi gönderin $\rightarrow$ durumun `PENDING_APPROVAL` olduğunu gösterin.
* **Hocaya Söyleyeceğiniz Ders Terimleri:**
  - *"Bu tek form arka planda 4 kritik kalite kararını birbirine bağlıyor:*
    1. ***Robustness (Idempotency):** Tarayıcı otomatik UUID v4 `X-Idempotency-Key` üretir; ağ kopsa veya çift tıklansa da DB'deki `UNIQUE(company_id, idempotency_key)` kısıtı çifte çekimi sıfırlar.*
    2. ***Reliability (Pessimistic Locking & Deterministic Ordering):** Gönderici ve alıcı cüzdanlar `sorted([sender_id, receiver_id])` sırasıyla `SELECT FOR UPDATE` ile kilitlenir; böylece hem **Race Condition** hem **Deadlock** matematiksel olarak engellenir.*
    3. ***Defensive Programming:** Veritabanı seviyesinde `CHECK (balance >= 0)` kısıtı vardır; kodda hata olsa bile bakiye asla eksiye düşemez.*
    4. ***Segregation of Duties (Görevler Ayrılığı):** 50.000 TL üstü tutar hemen karşıya geçmez, `reserved_balance` (bloke) alanına alınır."*

### Ekran 4: Maker-Checker Onay Masası (`/transfers/approvals`)
* **Ne Göstereceksiniz?**
  - Az önce oluşturulan (veya örnek verideki) `PENDING_APPROVAL` transferi **Onay Masası**nda açın.
  - `[Onayla]` veya gerekçe modalı ile `[Reddet]` aksiyonunu gösterin.
* **Hocaya Söyleyeceğiniz Ders Terimleri:**
  - *"Bu ekran **STRIDE — Elevation of Privilege (Yetki Yükseltme)** tehdidine karşı tasarım kararımızdır. Servis katmanındaki `initiated_by != approved_by` kuralı gereği transferi başlatan (Maker) kendi işlemini asla onaylayamaz; farklı yetkili (Checker) onaylayınca bloke tutar alıcıya geçer, reddederse gönderici bakiyesine atomik olarak iade edilir."*

### Ekran 5: Sanal POS Bakiye Yükleme (`/payments/top-up`)
* **Ne Göstereceksiniz?**
  - Animasyonlu sanal kart önizlemesini ve tutar girip gönderdiğinizde açılan **3D Secure doğrulama modalını** gösterin.
* **Hocaya Söyleyeceğiniz Ders Terimleri:**
  - *"Bakiye yüklemede **Lock Contention (Kilit Çekişmesi)** yaşamamak için dış servis / 3D Secure POS simülasyonunu veritabanı kilit bloğunun dışında çalıştırıp yalnızca onay sonrası atomik `CREDIT` kaydı atıyoruz."*

### Ekran 6: Risk ve Fraud Motoru (`/risk-rules`)
* **Ne Göstereceksiniz?**
  - **Emre İleri (`RISK_ADMIN`)** hesabıyla 6 canlı kural kartını (Tekil Tavan, Günlük Kümülatif Limit, Maker-Checker Eşiği, **Velocity: 10 dk / 5 işlem**, **Auto-Freeze: 3 ihlalde otomatik dondurma**) ve alt kısımdaki açıklama akordeonunu gösterin.
* **Hocaya Söyleyeceğiniz Ders Terimleri:**
  - *"Bu modül McCall'daki **Flexibility (Esneklik)** ve **Open/Closed Principle (Strategy Pattern)** kanıtıdır. Risk eşiklerini değiştirmek için kod derlemeye veya sistemi kapatmaya gerek yoktur (**0 saniye kesinti**). Ayrıca Galin RYE'nin **Erken Tespit** ayağı (Velocity 6. işlemde `429`) ve **Çözüm/Azaltma** ayağı (3 ihlalde **Auto-Freeze**) burada canlı yönetilir."*

### Ekran 7: Raporlar, Mutabakat ve Değiştirilemez Denetim İzi (`/reports`)
* **Ne Göstereceksiniz?**
  - **Ömer Faruk Karageriş (`AUDITOR` — Salt Okunur)** hesabıyla 3 sekmeyi sırayla gösterin:
    1. **İşlem Geçmişi:** Herhangi bir satıra tıklayıp **Dijital Dekont Modalı**nı açın.
    2. **Gün Sonu Mutabakatı:** **Mutabakat Çalıştır** butonuna basın $\rightarrow$ `RECONCILED_OK (%0 sapma)` sonucunu gösterin.
    3. **Değiştirilemez Denetim İzi:** Her kaydın önceki kayda bağlandığı **SHA-256 hash zincirini** gösterin.
* **Hocaya Söyleyeceğiniz Ders Terimleri:**
  - *"Bu ekran **Correctness (Doğruluk)** ve **Non-Repudiation (İnkâr Edilemezlik)** kanıtımızdır. Muhasebe defteri (`ledger_entries`) ve denetim izi (`audit_logs`) **Append-Only** tasarlanmıştır; hatalı işlem silinmez, **Ters Kayıt (Reversal)** ile düzeltilir. Gün sonu mutabakatı tüm bayilerde `(balance + reserved_balance) == SUM(CREDIT) - SUM(DEBIT)` denklemini kuruşu kuruşuna doğrular."*

---

## 4. Kod Gözden Geçirme (Peer Review) ile Yakalanan Kusurlar (Alt Çıktı iii)

Sunumda *"Ekip içi Peer Review yapmasaydık üretime çıkacak 2 kritik **Software Fault** yakaladık"* diyerek şu iki örneği gösterin:

1. **Kusur 1 — Karşılıklı Transferde Deadlock (`transfer_service.py`):**
   - *Hatalı Kod:* Önce `sender_id`, sonra `receiver_id` kilitleniyordu. A$\rightarrow$B ve B$\rightarrow$A aynı anda gelince **Circular Wait** / `DeadlockDetected` oluşuyordu.
   - *Düzeltme:* `first_id, second_id = sorted([sender_id, receiver_id])` ile her zaman küçük ID'den büyük ID'ye sıralı kilitleme yapıldı $\rightarrow$ **0 Deadlock**.
2. **Kusur 2 — Timeout Sonrası Çifte Çekim (`transfers.py`):**
   - *Hatalı Kod:* İstemci zaman aşımında isteği tekrarlayınca bakiye iki kez düşüyordu.
   - *Düzeltme:* `X-Idempotency-Key` veritabanı benzersiz kısıtına bağlandı; tekrar istekte yeni hareket yazılmadan ilk cevap dönüldü.

*(İsteğe bağlı canlı terminal kanıtı: `pytest` çalıştırılarak 8/8 güvenlik, izolasyon, eşzamanlılık ve mutabakat testinin geçtiği gösterilir.)*

---

## 5. Yaşanan Gerçek Mühendislik Zorlukları

1. **Kilit Çekişmesi (Lock Contention):** `SELECT FOR UPDATE` süresini kısaltmak için 3D Secure / POS simülasyonu transaction dışına alındı.
2. **Velocity Sorgu Yükü:** 10 dakikalık pencere sayımı tablo taraması yapıyordu; `(company_id, sender_wallet_id, status, created_at)` üzerinde **Composite Index** ile sorgu süresi **140 ms $\rightarrow$ 3 ms**'ye indi.
3. **YZ'nin Yanıltıcı Önerisini Reddetme (`B3` Stratejik Sürtünme):** Yapay zekâ eşzamanlılık için Python içi `threading.Lock` önerdi; çoklu worker ortamında çalışmayacağını görüp reddettik ve PostgreSQL satır kilidine geçtik.

---

## 6. Güncellenmiş DIR v2 (Yapay Zeka Kullanım) Beyanı

Görev-kritik finansal yazılım olduğu için **$R \ge 4$ zorunlu barajını** ve **KVKK / Veri Hijyeni (`A7`)** kuralını tam sağladık:

| Boyut | Puan | Kodlar | Kanıt |
| :--- | :---: | :--- | :--- |
| **Discover (D)** | **D5** | `A1, A2, A4, A6, A7` | Negatif kısıtlar (*eksi bakiye/deadlock yasak*) baştan tanımlandı; gerçek veri yerine sentetik tohum veri kullanıldı (**`A7` KVKK uyumlu**). |
| **Interact (I)** | **I4** | `B1, B2, B3, B4` | YZ'nin `threading.Lock` önerisi reddedildi (**`B3` Stratejik Sürtünme**); kilitleme stratejileri çok turlu kıyaslandı. |
| **Review (R)** | **R5** | `C1, C2, C3, C4, C6` | Kodlar yerel `pytest` sınır/yarış testleriyle doğrulandı (`C3`), otomatik doğrulama illüzyonuna düşmeden **epistemik onay (`C4`)** verildi ve ekipçe sözlü savunulabilir hale getirildi (`C6`). |

$$\text{DIR Skoru} = \text{Floor}(0.8 \times 5 \times 4 \times 5) = \mathbf{80} \quad (\text{Band 4: Yüksek Düzeyde Doğrulanmış Sorumlu İşbirliği})$$

---

## 7. 5 Kişilik Ekip Sunum Dağılımı (~1 Dakika / Kişi)

| Ekip Üyesi | Sistem Rolü | Göstereceği Arayüz & Anlatacağı Bölüm |
| :--- | :--- | :--- |
| **Fatih Korkmaz** | `SUPER_ADMIN` | 5 faz genel resmi, Faz 2$\rightarrow$Faz 3 iyileştirmeleri, `/login` + `/dashboard` + `/dealers` (Multi-Tenant, RBAC, Whitelist) |
| **Yusuf Dünya** | `DEALER_MANAGER` | `/transfers/new` (Idempotency, `SELECT FOR UPDATE`, `CHECK >= 0`) ve **Deadlock Peer Review** (öncesi/sonrası) |
| **Yusuf Aykut** | `DEALER_OPERATOR` | `/transfers/approvals` (Maker-Checker Görevler Ayrılığı) ve `/payments/top-up` (Sanal POS & Lock Contention çözümü) |
| **Emre İleri** | `RISK_ADMIN` | `/risk-rules` (Strategy Pattern, Velocity 10dk/5tx, Auto-Freeze, Composite Index 140ms$\rightarrow$3ms) |
| **Ömer Faruk Karageriş** | `AUDITOR` | `/reports` (Dijital Dekont, Append-Only SHA-256 Hash, Gün Sonu Mutabakatı %0 sapma), `pytest` kanıtı & **DIR v2 (80 puan)** |

---

## 8. Hocadan Gelebilecek Kritik Sorular & Net Yanıtlar

1. **"Neden Redis Distributed Lock yerine PostgreSQL `SELECT FOR UPDATE` seçtiniz?"**
   - *Yanıt:* Bakiye ACID garantili PostgreSQL içinde. Harici Redis kilidinde ağ kopmasında *split-brain* ve kilit/commit senkronizasyon kayması oluşur; DB satır kilidi `COMMIT/ROLLBACK` ile birebir atomiktir.
2. **"Deadlock olmayacağını nasıl garanti ediyorsunuz?"**
   - *Yanıt:* Tüm transferlerde cüzdanları deterministik olarak `sorted([sender_id, receiver_id])` sırasıyla kilitliyoruz; döngüsel bekleme (*circular wait*) oluşamadığı için deadlock matematiksel olarak imkânsızdır.
3. **"Maker kendi başlattığı 60.000 TL'lik transferi onaylayabilir mi?"**
   - *Yanıt:* Hayır. **Segregation of Duties** gereği hem RBAC hem servis katmanındaki `initiated_by != approved_by` kuralı bunu kesin olarak engeller.
4. **"Yapay zekâ kodunu körü körüne kabul etmediğinizin kanıtı nedir?"**
   - *Yanıt:* YZ'nin önerdiği `threading.Lock`'ı çoklu worker'da güvensiz olduğu için reddettik (**`B3` Stratejik Sürtünme**), Peer Review yaptık ve 8 otomatik testle (`pytest`) yerel ortamda bağımsız doğruladık (**`C3`, `C4` Epistemik Onay**).
