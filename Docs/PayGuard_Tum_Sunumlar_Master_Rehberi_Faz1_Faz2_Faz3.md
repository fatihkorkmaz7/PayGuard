# PayGuard — Sunum 1, 2 ve 3 Birleşik Master Sunum ve Demo Rehberi

> **Ders:** YAZ401 Yazılım Kalite Standartları (SQA)
> **Öğretim Elemanı:** Dr. Öğr. Üyesi Selami Bağrıyanık
> **Proje:** **PayGuard** — Çok Kiracılı (*Multi-Tenant*) B2B Bayi Cüzdanı ve Merkezi Ödeme Yönetim Platformu
> **Çekirdek Ekip:** Fatih Korkmaz · Emre İleri · Ömer Faruk Karageriş · Yusuf Dünya · Yusuf Aykut
> **Amaç:** Faz 1, Faz 2 ve Faz 3 sunumlarına ait tüm içerikleri **tekrarsız, sade ve sunuma doğrudan hazır** tek bir kaynakta toplamak; her sunumda tam olarak ne yapıldığını açıkça ortaya koymaktır.

---

## 0. Ortak Proje Özeti (Tüm Sunumlar İçin Tek Referans)

*Bu bölüm tüm sunumların ortak zeminidir; her sunumda baştan tekrar edilmez, yalnızca ilgili fazın çıktısına odaklanılır.*

- **Tek Cümlelik Tanım:** PayGuard, 50+ bayili şirketlerdeki dağınık nakit ve havale riskini ortadan kaldıran; her kuruşun izinli alıcı listesi (*Whitelist*), gerçek zamanlı risk motoru, çift onay (*Maker–Checker*) ve silinemez muhasebe defterinden geçtiği kapalı devre bir B2B kurumsal cüzdan platformudur.
- **Çözülen 5 Temel Problem:** (1) Yetkisiz/yanlış IBAN'a para kaçışı, (2) internet kesintisi veya çift tıklamayla mükerrer çekim, (3) eşzamanlı işlemlerde eksi bakiye (*Race Condition*), (4) ele geçirilen hesaptan hızlı kasa boşaltma, (5) kayıt silme ve gün sonu mutabakat kaosu.
- **Para Akışı (4 Yol):** Bakiye yükleme (Merkez toplu dağıtım veya Sanal POS + 3D Secure) $\rightarrow$ İzinli hesaplara (*Whitelist*) B2B transfer $\rightarrow$ 50.000 ₺ üzeri işlemlerde Çift Onay (*Maker–Checker*) $\rightarrow$ Hatalı işlemde kayıt silmeden Ters Kayıt (*Reversal*).

### 5 Fazlık Büyük Resim

| Sunum / Faz               | Ağırlık | Odak Noktası                                                                                                                 |                     Durum                     |
| :------------------------ | :--------: | :---------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------: |
| **Sunum 1 (Faz 1)** |     %5     | Ekip kurulumu, Tech Stack, Kanban süreci, kapsam ve 14 Use Case                                                              |                ✅ Tamamlandı                |
| **Sunum 2 (Faz 2)** |     %5     | McCall nicel kalite kontratı, ertelenen faktörler, 4 kalite kapısı, test planı, Security-by-Design, DIR v1               |                ✅ Tamamlandı                |
| **Sunum 3 (Faz 3)** |    %10    | Faz 2$\rightarrow$3 iyileştirmeleri, mimari kararlar, Peer Review kusurları, canlı arayüz demosu, kalite testleri, DIR v2 | ✅ Tamamlandı (Canlı Demo + 8/8 `pytest`) |
| **Faz 4 (Sonraki)** |    %10    | Beyaz/Kara Kutu & UAT testleri, McCabe Karmaşıklık (`< 10`), Deployment & Smoke Test                                     |                 🔜 Planlandı                 |
| **Faz 5 (Final)**   |   Final   | Maks. 20 sayfa nihai rapor, canlı final demosu, öğrenilen dersler, açık GitHub repo                                      |          🔜 Kademeli hazırlanıyor          |

---

# SUNUM 1 — Faz 1: Ekip Kurulumu, Ortam, Süreç ve Kapsam (%5)

> **Bu Sunumda Ne Yapıldı?**
> 5 kişilik ekip ve modül sahipliği kuruldu; kalite odaklı teknoloji yığını (*FastAPI + PostgreSQL 16 + React/TS + Docker*) seçildi; Kanban ve Demir Üçgen/Bileşik Kaplar proje yönetim planı oluşturuldu; çözülecek problem ve **14 yapılandırılmış Use Case (`UC-01`–`UC-14`)** ile sistem kapsamı netleştirildi.

### 1.1. Ekip Görev Dağılımı ve Modül Sahipliği (İç Anlaşma)

| Ekip Üyesi                                | Sistem Rolü        | Sorumlu Olduğu Modül                                                                                                                      | Use Case'ler                               |
| :----------------------------------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------- |
| **Fatih Korkmaz** *(Koordinatör)* | `SUPER_ADMIN`     | Kapsam yönetimi, JWT + RBAC kimlik doğrulama, Multi-Tenant (`company_id`) izolasyonu, Bayi & Whitelist yönetimi                        | `UC-01`, `UC-02`, `UC-03`            |
| **Yusuf Dünya**                     | `DEALER_MANAGER`  | Kontrollü B2B transfer motoru, sıralı satır kilitleme (`SELECT FOR UPDATE`), eşzamanlılık ve ağ kesintisi güvenli tekrar         | `UC-07`, `UC-09`                       |
| **Yusuf Aykut**                      | `DEALER_OPERATOR` | `Idempotency-Key` kontrollü bakiye yükleme, Sanal POS / toplu dağıtım, Maker–Checker onay akışı ve ters kayıt (*Reversal*)    | `UC-04`, `UC-05`, `UC-06`, `UC-08` |
| **Emre İleri**                      | `RISK_ADMIN`      | Kanban süreç yönetimi, kural tabanlı risk/fraud motoru (*Velocity 10 dk / 5 işlem*, limitler) ve otomatik dondurma (*Auto-Freeze*) | `UC-10`, `UC-11`, `UC-12`            |
| **Ömer Faruk Karageriş**           | `AUDITOR`         | Zaman planı, filtreli/sayfalı hareket raporlama, değiştirilemez denetim izi (*Audit Trail*), gün sonu mutabakatı ve test doğrulama | `UC-13`, `UC-14`                       |

### 1.2. Teknoloji Yığını (*Tech Stack*) ve Seçim Gerekçeleri

| Katman                       | Teknoloji                                       | Neden Seçildi? (Kalite Katkısı)                                                                                                |
| :--------------------------- | :---------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**           | `React 18` + `TypeScript` + `TailwindCSS` | Statik tip güvenliği ile derleme anında hata yakalama; 50 bayi ekranında yeniden kullanılabilir bileşenler.                 |
| **Backend**            | `Python 3.11` + `FastAPI` + `Pydantic`    | Uç noktada sıkı şema/sınır doğrulama (*Savunmacı Programlama*), asenkron performans ve otomatik `OpenAPI/Swagger`.    |
| **Veritabanı**        | `PostgreSQL 16`                               | Tam ACID bütünlüğü, `SELECT ... FOR UPDATE` satır kilidi, `CHECK (balance >= 0)` kısıtı ve bileşik indeks desteği. |
| **Altyapı & Süreç** | `Docker Compose` + `GitHub` + `Kanban`    | Tüm ekipte birebir aynı ortam (`< 3 dk` kurulum) ve `İncelemede` sütununda zorunlu akran incelemesi (*Peer Review*).    |

### 1.3. Proje Yönetimi: Demir Üçgen, Bileşik Kaplar ve 14 Haftalık Plan

- **Sabitler:** Zaman (14 haftalık akademik takvim) ve Kaynak (5 mühendis, açık kaynak araçlar).
- **Ödün Verilemez Çekirdek:** Kalite (sıfır eksi bakiye, sıfır çifte çekim, sıfır veri sızıntısı).
- **Ayar Vanası (Kapsam):** Takvim baskısında test veya güvenlikten ödün vermek yerine gerçek banka ISO 20022 entegrasyonu (*Mock POS ile ikame*) ve native mobil uygulama (*Responsive Web SPA ile ikame*) kapsam dışına alındı.

### 1.4. Sistem Kapsamı: 14 Yapılandırılmış Use Case Özeti

- **Kimlik & Yetki (`UC-01`–`UC-03`):** Multi-tenant giriş (`company_id` izolasyonu), bayi/rol yönetimi, merkez onaylı alıcı havuzu (*Whitelist*).
- **Cüzdan & Yükleme (`UC-04`–`UC-06`):** `Idempotency-Key` ile tekil bakiye yükleme, 50 bayiye toplu bakiye dağıtımı (*Batch*), silmeden muhasebe ters kaydı (*Reversal*).
- **Transfer & Onay (`UC-07`–`UC-09`):** Atomik ve kilitli B2B transfer, 50.000 ₺ üstü Çift Onay (*Maker–Checker*), ağ kesintisinde güvenli tekrar (*Safe Retry*).
- **Risk & Fraud (`UC-10`–`UC-12`):** Sıklık kuralı (*son 10 dk $\ge 5$ işlem reddi*), tekil/günlük limit denetimi, 3 ihlalde otomatik dondurma (*Auto-Freeze*) ve parametrik kural güncelleme.
- **Raporlama & Denetim (`UC-13`–`UC-14`):** Filtreli/sayfalı işlem geçmişi, silinemez denetim izi (*Append-Only*) ve gün sonu otomatik mutabakatı.

---

# SUNUM 2 — Faz 2: Stratejik Kalite Planlaması, Kalite Kapıları, Güvenlik ve DIR v1 (%5)

> **Bu Sunumda Ne Yapıldı?**
> Faz 1'deki fonksiyonel gereksinimler **"Ama... Sendromu"**na düşmemek için **McCall nicel kalite faktörlerine (İç Kontrat)** bağlandı; bilinçli ertelenen faktörler risk ve tetikleyicileriyle kaydedildi; YZ çağındaki doğrulama darboğazı için **4 Seviyeli Kalite Kapısı** ve **7 sınır/tetikleyici test senaryosu (`TST-01`–`TST-07`)** tanımlandı; **Security-by-Design (STRIDE + Galin RYE)** risk matrisi ve **DIR v1** taslak beyanı hazırlandı.

### 2.1. McCall Nicel Kalite Faktörleri (Paydaş Buzdağı — İç Kontrat)

| Bölge                                      | Kalite Faktörü                                  | Tüm Ekibin Kabul Ettiği Ölçülebilir Nicel Hedef                                                                         |
| :------------------------------------------ | :------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------- |
| **Su Üstü** *(Müşteri Odağı)* | **Doğruluk (*Correctness*)**             | Aynı `Idempotency-Key` ile 1.000 tekrarlı istekte mükerrer kayıt: **%0**; mutabakat sapması: **0.00 ₺**. |
| **Su Üstü**                         | **Bütünlük (*Integrity*)**             | Cross-tenant erişim, Whitelist dışı transfer ve kayıt silme başarı oranı: **%0** (%100 engelleme).             |
| **Su Üstü**                         | **Güvenilirlik (*Reliability*)**         | Eşzamanlı yarış testlerinde negatif bakiye: **%0**; aylık planlanmamış kesinti: **< 10 dk**.              |
| **Su Üstü**                         | **Verimlilik (*Efficiency*)**             | Risk motoru yanıtı: **< 100 ms**; transfer: **< 500 ms**; 100.000 kayıtta filtreli rapor: **< 2 sn**.   |
| **Su Üstü**                         | **Kullanılabilirlik (*Usability*)**      | Yeni bayi operatörünün ekranı öğrenme süresi: **< 2 saat**.                                                     |
| **Su Altı** *(Geliştirici)*       | **Bakım & Doğrulanabilirlik**             | Bildirilen arızanın kök neden analiz ve düzeltme süresi: **< 30 dk**.                                             |
| **Su Altı**                          | **Esneklik (*Flexibility*)**              | Yeni risk/limit kuralının kod derlemeden devreye alınma kesintisi: **0 sn**.                                        |
| **Su Altı**                          | **Test Edilebilirlik (*Testability*)**    | Çekirdek finansal servis ve risk motoru birim test kapsamı: **$\ge$ %85**.                                         |
| **Su Altı**                          | **Taşınabilirlik & Hayatta Kalabilirlik** | `docker compose up` kurulumu: **< 3 dk**; kesinti sonrası yarım kalmış (*orphan*) işlem: **%0**.        |

### 2.2. Bilinçli Ertelenen Kalite Faktörleri Matrisi

| Ertelenen Faktör / Özellik                   | Kabul Edilen Risk                                                                  | Devreye Alınma Tetikleyici Koşulu (*Trigger*)                                  |
| :--------------------------------------------- | :--------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| **Aktif-Aktif Çok Bölgeli DB Kümesi** | Donanım çöküşünde yedekten dönene kadar geçici kesinti *(Düşük-Orta)* | Eşzamanlı aktif bayi **> 500** veya trafik **> 100 TPS** olduğunda. |
| **Soğuk Arşiv Veri Deposu**            | Büyük log tablolarında disk büyümesi *(Düşük)*                           | `audit_logs` tablosu **aylık 10 milyon satırı** aştığında.          |
| **Gerçek Banka EFT/FAST (ISO 20022)**   | Canlı banka API hata kodlarının farklı davranması *(Orta)*                  | İlk kurumsal pilot müşteri entegrasyonuna geçildiğinde.                       |

### 2.3. Dört Seviyeli Kalite Kapıları (*Doğrulama Hunisi*) ve Test Planı

YZ çağında darboğaz kod üretimi değil **gözden geçirme ve doğrulamadır**. Kanban `İncelemede` sütunu 4 zorunlu kapıya bağlanmıştır:

1. **Kapı 1 (Statik Analiz & Gizlilik):** `tsc`, `Ruff`, `Bandit` hatası = `0`; kodda unutulmuş şifre/kişisel veri = `0`.
2. **Kapı 2 (Birim & Sınır Değerleri):** Çekirdek kapsam $\ge$ %85; `0 ₺`, `-1 ₺`, tam limit, `limit + 0.01 ₺`, 10 dk'da `4., 5., 6.` işlem testleri %100 geçer.
3. **Kapı 3 (Entegrasyon & YZ Varsayım Kontrolü):** Paralel yarış, çift `Idempotency-Key`, Cross-Tenant sızma testleri %100 geçer; YZ'nin ürettiği kod negatif testle doğrulanmadan kabul edilmez.
4. **Kapı 4 (Akran İncelemesi — Peer Review):** Yazan kişi dışında en az 1 ekip üyesinin PR kontrol listesi onayı zorunludur.

| Test ID          | Hedef & Test Edilen Varsayım      | Sınır / Tetikleyici                                          | Beklenen Savunmacı Sonuç                                                        |
| :--------------- | :--------------------------------- | :------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| **TST-01** | `UC-01` Cross-Tenant IDOR        | Şirket A token'ı ile Şirket B cüzdanına istek             | `403 Forbidden` + `audit_logs` ihlal kaydı                                   |
| **TST-02** | `UC-04` Çifte Yükleme          | Aynı `Idempotency-Key` ile 20 paralel `POST`              | Yalnızca 1 bakiye artışı, diğer 19'a ilk yanıt                              |
| **TST-03** | `UC-07` Eksi Bakiye Yarışı    | `10.000 ₺` bakiyeden aynı anda 2× `8.000 ₺`            | İlki `2.000 ₺`'ye düşürür, ikincisi `400` alır                         |
| **TST-04** | `UC-07` Karşılıklı Deadlock  | Eşzamanlı Bayi 1$\rightarrow$2 ve Bayi 2$\rightarrow$1     | Sıralı kilitle **0 Deadlock**, ikisi de tamamlanır                       |
| **TST-05** | `UC-10` Velocity Sınırı       | 10 dk içinde 4., 5. ve 6. işlem                              | 4. ve 5. `200 OK`; 6. işlem `< 100 ms` içinde `429`                       |
| **TST-06** | `UC-08/11` Limit & Çift Onay    | `-0.01`, `0`, `50.000`, `50.000,01`, `100.000,01 ₺` | `<=0`→`422`; `50K`→`SUCCESS`; `50K+`→`PENDING`; `100K+`→`403` |
| **TST-07** | `UC-14` Silinemezlik & Mutabakat | `DELETE/UPDATE ledger_entries` + mutabakat                   | Trigger engeller; 50 bayide `%0` sapma (`RECONCILED_OK`)                      |

### 2.4. Tasarımdan İtibaren Güvenlik (*Security-by-Design*: STRIDE + Galin RYE)

| Risk             | Tehdit (STRIDE)                                    | Baştan Verilen Mimari Karar                                            | Galin RYE (Önleme – Erken Tespit – Çözüm)                                                              |
| :--------------- | :------------------------------------------------- | :---------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| **RSK-01** | Yarış Koşulu / Eksi Bakiye (*Tampering*)      | Sıralı `SELECT ... FOR UPDATE` + `CHECK (balance >= 0)`           | **Ö:** Satır kilidi • **T:** Kapı 3 yarış testi • **Ç:** Otomatik `ROLLBACK`     |
| **RSK-02** | Sahte IBAN'a Kaçış (*Elevation of Privilege*) | Serbest IBAN alanı tasarımdan kaldırıldı; zorunlu *Whitelist*    | **Ö:** Whitelist • **T:** İhlal audit kaydı • **Ç:** `>50K ₺` Maker–Checker      |
| **RSK-03** | Şirketler Arası Sızıntı (*Info Disclosure*) | `company_id` istemciden alınmaz, imzalı JWT'den okunur              | **Ö:** JWT izolasyonu • **T:** `TST-01` testi • **Ç:** Oturum sonlandırma           |
| **RSK-04** | Hızlı Kasa Boşaltma (*Fraud / DoS*)           | Senkron Risk Motoru (10 dk / 5 işlem + günlük tavan)                 | **Ö:** Limitler • **T:** Velocity kuralı • **Ç:** 3 ihlalde **Auto-Freeze**     |
| **RSK-05** | Kayıt Silme (*Repudiation*)                     | **Append-Only** `ledger_entries` & `audit_logs` + Ters Kayıt | **Ö:** DB `UPDATE/DELETE` yasağı • **T:** Gün sonu mutabakatı • **Ç:** Karantina |

### 2.5. DIR v1 Taslak Beyanı Özeti

- **Skor:** $\text{D}=5,\ \text{I}=4,\ \text{R}=5 \implies \text{DIR} = \text{Floor}(0.8 \times 5 \times 4 \times 5) = \mathbf{80/100}$ (**Band 4 — Üst Düzey Sorumluluk**).
- **Mutlak Veto Uyumu:** Gerçek veri yerine tamamen sentetik şema kullanıldı (**`A7` KVKK uyumlu**); görev-kritik finansal yazılım barajı (**$R = 5 \ge 4$**) yerel Docker paralel testleriyle (**`C3`, `C4`**) sağlandı.

---

# SUNUM 3 — Faz 3: Kalite Odaklı Tasarım, Kod Gözden Geçirme, Canlı Demo ve DIR v2 (%10)

> **Bu Sunumda Ne Yapıldı?**
> Faz 2'deki kâğıt üzerindeki kalite kararları **çalışan koda ve canlı arayüze** dönüştürüldü; mimari alternatifler kıyaslanarak en güvenli teknik kararlar verildi; ekip içi **Peer Review** ile canlıya çıksaydı kritik arıza yaratacak **3 Software Fault** yakalanıp düzeltildi; 8/8 `pytest` testi geçirildi; **canlı arayüz demosu** ve **DIR v2** beyanı tamamlandı.

> **Hocanın Ana Mesajı:** *"Demonun tamamlanmış bir ürün olması gerekmiyor; asıl görmek istediğim, **kalite odaklı tasarım kararlarınızın koda ve ürüne nasıl yansıdığı.**"*

### 3.1. Faz 2'den Faz 3'e Yapılan Somut İyileştirmeler

1. **Belirsiz Hedeflerin Koda Gömülmesi:** "Sistem tutarlı olsun" hedefi; veritabanı `CHECK (balance >= 0)` kısıtına, sıralı satır kilidine ve %0 sapmalı mutabakat servisine dönüştü.
2. **Shift-Left Kalite Kapıları:** `Ruff` (linter), `Bandit` (SAST) ve `tsc` tip kontrolleri kodlama anına çekildi.
3. **Append-Only Güvenlik Zinciri:** Faz 2'deki STRIDE tahrifat riskine karşı `audit_logs` tablosuna SHA-256 hash zinciri eklendi.

### 3.2. Mimari Seçenekler ve Verilen Teknik Kararlar

```
[ React 18 / TS Arayüzü (UUID Idempotency + RBAC) ]
                        │ HTTPS + JWT
[ FastAPI Gateway (JWT Tenant Context + Pydantic Doğrulama) ]
                        │
[ Servis Katmanı (Wallet / Transfer / Maker-Checker) ] ──▶ [ Fraud Engine (Strategy Pattern) ]
                        │
[ Repository Katmanı (Sıralı SELECT FOR UPDATE + company_id Filtresi) ]
                        │
[ PostgreSQL 16 (ACID, CHECK balance >= 0, Append-Only Audit & Ledger) ]
```

| Tasarım Sorusu                      | Elenen Seçenekler                                                                                    | Seçilen Karar & Kalite Gerekçesi                                                                              |
| :----------------------------------- | :---------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| **Eşzamanlılık Kontrolü**  | Python `threading.Lock` *(çoklu sunucuda bozulur)*; Redis Lock *(ağ kopmasında split-brain)* | **PostgreSQL `SELECT FOR UPDATE`:** Kilit ile `COMMIT/ROLLBACK` birebir atomik (*Reliability*).     |
| **Çok Kiracılı İzolasyon** | Şirket başına ayrı DB *(yüksek maliyet)*; istemciden `company_id` almak *(IDOR riski)*     | **Ortak DB + İmzalı JWT `company_id`:** Sunucu tarafında zorunlu filtre (*Integrity*).             |
| **Risk / Fraud Kuralları**    | Kuralları koda gömmek *(değişiklikte yeniden derleme gerekir)*                                  | **Strategy Pattern + Parametrik Tablo:** 0 saniye kesintiyle canlı kural güncelleme (*Flexibility*).  |
| **Hatalı İşlem Düzeltme**  | Kaydı silmek/güncellemek *(denetim izi kaybolur)*                                                 | **Append-Only Defter + Ters Kayıt (*Reversal*) + SHA-256:** İnkâr edilemezlik (*Non-Repudiation*). |

### 3.3. Akran Kod Gözden Geçirme (*Peer Review*) ile Yakalanan 3 Kritik Kusur

1. **Kusur 1 — Karşılıklı Transferde Deadlock (`transfer_service.py`):**
   - *Hata:* Önce `sender_id`, sonra `receiver_id` kilitleniyordu. A$\rightarrow$B ve B$\rightarrow$A aynı anda gelince `DeadlockDetected` oluşuyordu.
   - *Çözüm:* `first_id, second_id = sorted([sender_id, receiver_id])` ile her zaman küçük ID'den büyüğe sıralı kilitleme yapıldı $\rightarrow$ **0 Deadlock**.
2. **Kusur 2 — Zaman Aşımında Çifte Çekim (`transfers.py`):**
   - *Hata:* İstemci timeout sonrası isteği tekrarlayınca bakiye iki kez düşüyordu.
   - *Çözüm:* `X-Idempotency-Key` benzersiz kısıta bağlandı; tekrar istekte yeni kayıt açılmadan ilk sonuç döndürüldü.
3. **Kusur 3 — Kendi İşlemini Onaylama & Başlangıç Bakiyesi Mutabakat Sapması:**
   - *Hata:* Sadece rol kontrolü yapan Maker kendi 50K+ işlemini onaylayabiliyordu; açılış bakiyeleri deftere yazılmadığı için mutabakat sapma veriyordu.
   - *Çözüm:* `initiated_by != approved_by` (Görevler Ayrılığı) zorunlu kılındı ve açılış bakiyeleri deftere işlenerek mutabakat **%0 sapmaya** getirildi.

### 3.4. Canlı Arayüz Demosunda Gösterilen Ekranlar (Adım Adım Akış)

|    Adım    | Ekran / Rota             | Ekranda Ne Gösterildi?                                                                                                                                                               | Vurgulanan Kalite Mesajı                                                                                                                     |
| :---------: | :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | `/login`               | **Fatih Korkmaz (`SUPER_ADMIN`)** ile tek tıkla girilir; açılır-kapanır sol menü gösterilir.                                                                           | **Security-by-Design & RBAC:** `company_id` JWT'den okunur; 5 hatalı girişte hesap kilitlenir, 2FA desteklenir.                     |
| **2** | `/dashboard`           | 4 canlı KPI kartı ve tüm durum rozetleri (`SUCCESS`, `PENDING_APPROVAL`, `RISK_REJECTED`, `REJECTED`, `FAILED`) gösterilir.                                             | **Usability & Gözlemlenebilirlik:** Merkez tüm onay bekleyen ve riskten dönen işlemleri tek ekranda görür.                        |
| **3** | `/dealers`             | 50 bayi, Aktif/Dondurulmuş filtresi ve sağda **Whitelist** listesi gösterilir.                                                                                               | **Galin RYE — Önleme:** Serbest IBAN yasaktır; şüpheli bayi tek tuşla dondurulur.                                                 |
| **4** | `/transfers/new`       | Whitelist'ten alıcı seçilir, **`65.000 ₺`** yazılır $\rightarrow$ sarı **Maker-Checker uyarısı** çıkar $\rightarrow$ gönderilir (`PENDING_APPROVAL`). | **4 Karar Bir Arada:** UUID `Idempotency-Key`, sıralı `SELECT FOR UPDATE`, `CHECK >= 0` ve bloke bakiye (`reserved_balance`). |
| **5** | `/transfers/approvals` | Bekleyen işlem açılır; `[Onayla]` veya gerekçe modalı ile `[Reddet]` gösterilir.                                                                                           | **Segregation of Duties:** `initiated_by != approved_by` kuralı gereği başlatan kişi kendi işlemini onaylayamaz.                 |
| **6** | `/payments/top-up`     | Sanal kart önizlemesi ve **3D Secure doğrulama modalı** gösterilir.                                                                                                         | **Lock Contention Çözümü:** 3D Secure beklemesi DB kilidinin dışında çalışır; onay sonrası atomik `CREDIT` atılır.      |
| **7** | `/risk-rules`          | **Emre İleri (`RISK_ADMIN`)** ile 6 canlı kural kartı (Velocity 10 dk / 5 işlem, Auto-Freeze 3 ihlal) gösterilir.                                                        | **Flexibility (Strategy Pattern):** Kod derlemeden 0 sn kesintiyle kural güncelleme; 6. işlemde `429` engeli.                       |
| **8** | `/reports`             | **Ömer Faruk (`AUDITOR`)** ile 3 sekme: (1) Dijital Dekont, (2) **Mutabakat Çalıştır** $\rightarrow$ `%0 sapma`, (3) **SHA-256 Denetim İzi**.           | **Correctness & Non-Repudiation:** Append-Only defter + hash zinciri + kuruşu kuruşuna mutabakat.                                     |
| **9** | `/login` (Kapanış)   | **Yusuf Aykut (`DEALER_OPERATOR`)** ile girilip menünün otomatik daraldığı gösterilir.                                                                                  | **Yetki İzolasyonu:** Normal bayi Risk Kuralları ve Onay Masası'nı ne arayüzde ne API'de görebilir.                               |

### 3.5. Faz 3'te Uygulanan Yazılım Kalite Testleri ve Doğrulama Kanıtları

Projede yalnızca manuel ekran kontrolü yapılmamış; **statik analiz, API entegrasyon, sınır değeri, güvenlik/izolasyon ve eşzamanlılık** testleri doğrudan koda entegre edilerek doğrulanmıştır:

- **Backend Otomatik Test Paketi (`cd backend && pytest -q`):** `pytest`, `pytest-asyncio` ve `httpx.AsyncClient` ile her test için izole geçici veritabanında çalışan **8/8 geçen otomatik test**:

| Test Dosyası                      | Test Fonksiyonu                            | Test Türü & Kalite Faktörü                    | Neyi Doğruluyor?                                                                                                  |
| :--------------------------------- | :----------------------------------------- | :------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------- |
| `test_critical_flows.py`         | `test_login_success`                     | Fonksiyonel / Güvenlik (*Integrity*)           | Geçerli kullanıcı bilgileriyle JWT oturum açma ve erişim doğrulaması.                                       |
| `test_critical_flows.py`         | `test_idempotent_topup`                  | İdempotency (*Correctness*)                    | Aynı `X-Idempotency-Key` ile tekrarlanan bakiye yüklemede mükerrer kayıt oluşmaması.                       |
| `test_critical_flows.py`         | `test_b2b_transfer_success`              | Entegrasyon / Atomiklik (*Reliability*)         | Whitelist onaylı alıcıya bakiye düşüm-artımının atomik tamamlanması.                                     |
| `test_critical_flows.py`         | `test_transfer_velocity_rule`            | Sınır Değeri (*Boundary / Efficiency*)       | Risk motorunun 10 dakikalık pencerede işlem sıklığı eşiği aşıldığında isteği reddetmesi.             |
| `test_critical_flows.py`         | `test_maker_checker_flow`                | Yetki & İş Akışı (*Segregation of Duties*) | 50.000 ₺ üzeri transferin `PENDING_APPROVAL`'a düşmesi ve farklı yetkili (Checker) onayıyla tamamlanması. |
| `test_critical_flows.py`         | `test_reconcile_endpoint`                | Veri Bütünlüğü (*Correctness*)             | Gün sonu mutabakat servisinin tüm cüzdanlarda `%0` sapma (`RECONCILED_OK`) vermesi.                         |
| `test_security_and_isolation.py` | `test_cross_tenant_wallet_access_denied` | Güvenlik / IDOR (*Multi-Tenant Integrity*)     | Farklı şirketin cüzdanına erişim denemesinin veritabanına ulaşmadan reddedilmesi.                           |
| `test_security_and_isolation.py` | `test_idempotent_parallel_topup`         | Eşzamanlılık (*Concurrency / Robustness*)    | Aynı `X-Idempotency-Key` ile paralel gelen yükleme isteklerinde tek işlem işlenmesi.                         |

- **Statik Analiz ve Derleme Kalite Kapıları:**
  - **Backend:** `Ruff` ile stil/linter denetimi + `Pydantic` ile uç noktada negatif/sıfır tutar ve şema dışı girdi reddi.
  - **Frontend:** `npm run build` ile `TypeScript` statik tip kontrolü ve Vite üretim derleme doğrulaması (0 tip/derleme hatası).
  - **Veritabanı Savunmacı Kısıtları:** `CHECK (balance >= 0)`, `UNIQUE(company_id, idempotency_key)`, sıralı `SELECT ... FOR UPDATE` ve Append-Only `audit_logs` SHA-256 hash zinciri.

### 3.6. Yaşanan Mühendislik Zorlukları ve Çözümleri

1. **Kilit Çekişmesi (*Lock Contention*):** 3D Secure / POS simülasyonu veritabanı kilit bloğunun dışına çıkarılarak kilit süresi milisaniye seviyesine indirildi.
2. **Velocity Sorgu Yükü:** `(company_id, sender_wallet_id, status, created_at)` üzerinde **Composite Index** ile 10 dk sayım sorgusu **140 ms $\rightarrow$ 3 ms**'ye düşürüldü.
3. **YZ'nin Yanıltıcı Önerisi (`B3` Stratejik Sürtünme):** YZ'nin önerdiği Python `threading.Lock` çoklu worker'da çalışmayacağı için reddedilip PostgreSQL satır kilidine geçildi.
4. **Test Ortamı Farkı (SQLite vs PostgreSQL):** Hafif test veritabanı (SQLite) ile paralel isteklerde yaşanan bağlantı çakışmaları izole async fixture yapısıyla çözülerek tüm **8/8 testin** kararlı geçmesi sağlandı.

### 3.7. Güncellenmiş DIR v2 Beyanı (Faz 3)

| Boyut                  |     Puan     | Kodlar                 | Faz 3 Kanıtı                                                                                                                               |
| :--------------------- | :----------: | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| **Discover (D)** | **D5** | `A1, A2, A4, A6, A7` | Negatif kısıtlar (*eksi bakiye/deadlock yasak*) baştan verildi; gerçek veri yerine sentetik veri kullanıldı (**`A7` KVKK**). |
| **Interact (I)** | **I4** | `B1, B2, B3, B4`     | YZ'nin `threading.Lock` önerisi reddedildi (**`B3` Stratejik Sürtünme**); kilitleme stratejileri kıyaslandı.                  |
| **Review (R)**   | **R5** | `C1, C2, C3, C4, C6` | Satır satır Peer Review + 8/8 yerel `pytest` doğrulaması (`C3`) + otomatik illüzyona düşmeden **epistemik onay (`C4`)**.  |

$$
\text{DIR Skoru} = \text{Floor}(0.8 \times 5 \times 4 \times 5) = \mathbf{80/100} \quad (\text{Band 4 — Yüksek Düzeyde Doğrulanmış Sorumlu İşbirliği})
$$

### 3.8. 5 Kişilik Ekip Sunum Dağılımı (~1 Dakika / Kişi)

| Ekip Üyesi                      | Rol                 | Sunumda Anlattığı Bölüm                                                                                         |
| :------------------------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------- |
| **Fatih Korkmaz**          | `SUPER_ADMIN`     | Büyük resim, Faz 2$\rightarrow$3 iyileştirmeleri, `/login`, `/dashboard`, `/dealers`                        |
| **Yusuf Dünya**           | `DEALER_MANAGER`  | Mimari kararlar, **Deadlock & Çifte Çekim Peer Review**, `/transfers/new`                                  |
| **Yusuf Aykut**            | `DEALER_OPERATOR` | `/transfers/approvals` (Maker-Checker), `/payments/top-up` (Sanal POS) ve normal kullanıcı rol farkı          |
| **Emre İleri**            | `RISK_ADMIN`      | `/risk-rules` (Strategy Pattern, Velocity, Auto-Freeze) ve **yaşanan zorluklar & çözümler**              |
| **Ömer Faruk Karageriş** | `AUDITOR`         | `/reports` (Dekont, %0 sapmalı mutabakat, SHA-256 denetim izi), `pytest` kanıtı ve **DIR v2 (80 puan)** |
