# PayGuard — Faz 1 & Faz 2 Tam Çıktıları: Kalite Faktörleri, Kalite Kapıları, Test Planı, Security-by-Design ve DIR Beyanı

> **Ders:** YAZ401 Yazılım Kalite Standartları | **Öğretim Elemanı:** Dr. Öğr. Üyesi Selami Bağrıyanık  
> **Proje:** PayGuard — Çok Kiracılı B2B Bayi Cüzdanı ve Merkezi Ödeme Yönetim Sistemi  
> **Ekip Koordinatörü:** Fatih Korkmaz  
> **Bu Dosyanın Amacı:** Hocanın Faz 1 ve Faz 2 kapsamında istediği tüm kalite mühendisliği çıktılarını (*McCall Non-Fonksiyonel Gereksinimler, Ertelenen Kalite Faktörleri Matrisi, 4 Seviyeli Kalite Kapısı, Doğrulama Odaklı Test Planı, Security-by-Design Risk Değerlendirmesi ve Hafta 4 Formatında DIR Taslak Beyan Formu*) tek dosyada eksiksiz sunmaktır.

---

## 1. Non-Fonksiyonel Kalite Gereksinimleri (McCall & Genişletilmiş Model Eşleştirmesi)

Faz 1'deki işlevsel gereksinimlerimiz (*Use Case'ler*), derste işlenen **"Ama... Sendromu"** (*işlevsel olarak doğru hesaplayan fakat sahada çöken, güvensiz veya bakımı imkansız sistem*) durumuna düşmemek için **Paydaş Buzdağı (*Iceberg*)** modeline göre sayısal (nicel) kabul ölçütlerine bağlanmıştır:

### 1.1. Buzdağının Su Üstü (Müşteri Odağı — Ürün İşleyişi / *Product Operation*)
| Kalite Faktörü | PayGuard Uygulamasındaki Teknik Karşılığı | Tüm Ekibin Kabul Ettiği Ölçülebilir Nicel Hedef |
| :--- | :--- | :--- |
| **Doğruluk (*Correctness*)** | Bakiye yükleme (`UC-04`), atomik transfer (`UC-07`), ters kayıt (`UC-06`) ve gün sonu mutabakatında (`UC-14`) kuruş hatası veya mükerrer işlem olmaması. | Aynı `Idempotency-Key` ile gelen 1.000 tekrarlı istekte mükerrer bakiye kaydı: **%0**; mutabakat sapması: **0.00 ₺ (%0)**. |
| **Bütünlük (*Integrity*)** | Şirketler arası veri ayrımı (`UC-01 company_id`), izinli alıcı hesap havuzu (`UC-03 Whitelist`), çift onay (`UC-08`) ve silinemez denetim izi (`UC-14`). | Cross-tenant veri okuma/yazma, whitelist dışı transfer ve geçmiş hareket kaydı silme/değiştirme başarı oranı: **%0** (%100 engelleme). |
| **Güvenilirlik (*Reliability*)** | Eşzamanlı transferlerde (`UC-07`) satır kilidi ve hata anında otomatik `ROLLBACK` ile tutarlılığın korunması. | Eşzamanlı yarış testlerinde negatif bakiye oluşumu: **%0**; mesai saatlerinde aylık planlanmamış kesinti: **< 10 dakika**. |
| **Verimlilik (*Efficiency*)** | İndeksli sıklık (*velocity*) kuralı sorgusu (`UC-10`) ve sayfalı hareket raporlamasının (`UC-13`) düşük donanım kaynağıyla hızlı çalışması. | Risk kural motoru yanıt süresi: **< 100 ms**; transfer tamamlama: **< 500 ms**; 100.000 kayıtta filtreli rapor sayfası: **< 2 saniye**. |
| **Kullanılabilirlik (*Usability*)** | 50 bayideki farklı teknik seviyedeki şube personelinin hatasız işlem yapabilmesi için sadeleştirilmiş arayüz ve *Whitelist* açılır listesi. | Yeni bir bayi operatörünün temel cüzdan ve transfer ekranını öğrenme süresi: **< 2 saat**. |

### 1.2. Buzdağının Su Altı (Geliştirici Sorumluluğu — Revizyon, Geçiş ve Ek Faktörler)
| Kalite Faktörü | PayGuard Uygulamasındaki Teknik Karşılığı | Tüm Ekibin Kabul Ettiği Ölçülebilir Nicel Hedef |
| :--- | :--- | :--- |
| **Bakım Yapılabilirlik (*Maintainability*) & Doğrulanabilirlik (*Verifiability*)** | `TypeScript` statik tip güvenliği ve `FastAPI` katmanlı servis mimarisi (`Router → Service/Rule Engine → Repository`) ile kodun statik olarak kolay denetlenmesi. | Canlıda veya testte bildirilen bir arızanın kök neden analiz ve düzeltme süresi: **< 30 dakika**. |
| **Esneklik (*Flexibility*)** | Risk kurallarının (*son 10 dk $\ge 5$ işlem eşiği*, tekil/günlük limitler) kaynak kod içine gömülmeyip parametrik tablodan yönetilmesi (`UC-12`). | Yeni bir limit veya sıklık politikasının kod derlemeden devreye alınma kesinti süresi: **0 saniye**. |
| **Test Edilebilirlik (*Testability*)** | Bağımsız servis katmanı, korelasyon ID'li loglama ve yerel `Docker` test veritabanı. | Çekirdek finansal servis ve risk motorunda otomatik birim test kapsamı (*coverage*): **$\ge$ %85**. |
| **Taşınabilirlik (*Portability*) & Birlikte Çalışabilirlik (*Interoperability*)** | `Docker` konteynerizasyonu ile işletim sistemi bağımsızlığı ve `OpenAPI 3.1` standart şemasıyla dış ERP/muhasebe uyumu. | Yeni bir işletim sistemi/sunucu ortamında `docker compose up` ile tam ayağa kalkma süresi: **< 3 dakika**. |
| **Bekasına Devam Edilebilirlik (*Survivability*)** | İşlem ortasında ağ/sunucu kesintisi yaşandığında ACID `ROLLBACK` ve `Safe Retry` (`UC-09`) ile veri bozulmadan hizmetin sürmesi. | Kesinti sonrası yarım kalmış (*yetim/orphan*) finansal işlem oranı: **%0**. |

---

## 2. Ertelenen Kalite Faktörleri Matrisi (Risk ve Tetikleyici Koşul Kaydı)

Hocanın Faz 2 geri bildirimindeki *"Ertelenen faktörler de riski ve tetikleyicisiyle birlikte kayıt altına alınmalı"* kuralı uyarınca, Bileşik Kaplar (Kapsam–Zaman–Kaynak) dengesini korumak için MVP aşamasında bilinçli olarak ertelenen faktörler:

| Ertelenen Kalite Faktörü | Ertelenen Özellik ve Gerekçesi | Kabul Edilen Risk ($\text{Hasar} \times \text{Olasılık}$) | Devreye Alınma Tetikleyici Koşulu (*Trigger Condition*) |
| :--- | :--- | :--- | :--- |
| **Genişletilebilirlik (*Expandability* — Aktif-Aktif Çok Bölgeli Veritabanı Kümesi)** | Faz 1–3'te hedef kitle şirket başına 50 bayi olduğu için tek `PostgreSQL` birincil sunucusu yeterlidir; dağıtık çok bölgeli (*multi-region*) yazma kümesi karmaşıklığı ertelendi. | Veri merkezi seviyesinde donanım çöküşü olursa yedekten dönene kadar geçici kesinti riski *(Orta Hasar $\times$ Düşük Olasılık = Düşük-Orta Risk)*. | Platformdaki eşzamanlı aktif bayi sayısı **500'ü aştığında** veya saniyedeki finansal işlem sayısı **100 TPS üzerine çıktığında** okuma replikası ve çok bölgeli küme devreye alınacaktır. |
| **Taşınabilirlik (*Portability* — Çoklu Veritabanı Motoru / NoSQL Soyutlaması)** | `PostgreSQL`'e özgü `SELECT ... FOR UPDATE` ve ACID kilit mekanizmaları doğrudan kullanıldığı için başka bir DB motoruna (ör. MongoDB/MySQL) anında geçiş soyutlaması ertelendi. | Gelecekte farklı bir veritabanı motoruna geçiş istenirse sorgu katmanını yeniden yazma maliyeti *(Düşük Risk)*. | `audit_logs` tablosu **aylık 10 milyon satırı aştığında** yalnızca soğuk denetim logları için ayrı bir arşiv veri deposu eklenecektir. |
| **Birlikte Çalışabilirlik (*Interoperability* — Gerçek Banka EFT/FAST Canlı Ağ Geçidi)** | Akademik proje ortamında gerçek banka ağlarına canlı bağlantı yerine standart `OpenAPI` sözleşmeli iç cüzdan defteri kullanılmaktadır. | Dış banka API gecikme ve hata kodlarının canlıda farklı davranma riski *(Orta Risk)*. | Kurumsal pilot müşteri entegrasyonuna geçildiğinde dış banka *Webhook / ISO 20022* adaptör katmanı devreye alınacaktır. |

---

## 3. Kalite Kapıları (*Quality Gates*) ve Doğrulama Odaklı Test Planı

Yapay zeka destekli yazılım geliştirmede temel darboğaz kod üretimi değil, **gözden geçirme ve doğrulama (*Doğrulama Hunisi*)** aşamasıdır. Bu nedenle Kanban panomuzdaki **`İncelemede (In Review)`** sütunu 4 zorunlu **Kalite Kapısına** bağlanmıştır:

### 3.1. Dört Seviyeli Kalite Kapısı Mimarisi
1. **Kapı 1 — Statik Analiz, Tip Güvenliği ve Gizlilik Geçidi:**
   - `TypeScript` (`tsc --noEmit`) ve Python (`Ruff / MyPy`) tip/stil hatası = **0**.
   - Kod içinde unutulmuş gizli anahtar (*hardcoded JWT secret, DB password*) veya gerçek kişisel veri = **0**.
2. **Kapı 2 — Birim ve Sınır Değeri (*Boundary Value*) Test Geçidi:**
   - Çekirdek transfer ve risk motorunda birim test kapsamı $\ge$ **%85**.
   - Tüm sınır değerleri (`0.00 ₺`, `-1.00 ₺`, tam limit değeri, `limit + 0.01 ₺`, 10 dakikada `4., 5. ve 6.` işlem) %100 geçmelidir.
3. **Kapı 3 — Entegrasyon, Eşzamanlılık ve YZ Varsayım Doğrulama Geçidi:**
   - Gerçek `PostgreSQL` test konteyneri üzerinde paralel transfer (*race condition*), çift `Idempotency-Key` ve `Cross-Tenant` sızma testleri %100 geçmelidir.
   - **YZ Varsayım Kontrolü:** Yapay zekanın ürettiği hiçbir kod veya test, yerel ortamda negatif testle (*testi kasten bozup yakaladığını görerek*) doğrulanmadan kabul edilmez.
4. **Kapı 4 — Akran Kod Gözden Geçirmesi (*Peer Review*):**
   - Kodu yazan kişi dışında en az 1 ekip üyesinin `GitHub Pull Request` üzerinde kontrol listesini (`company_id` filtresi var mı? `FOR UPDATE` sıralı mı? `Idempotency` kontrolü var mı?) onaylaması zorunludur.

### 3.2. Sınır Değerleri, Tetikleyici Koşullar ve Varsayımları Kapsayan Test Planı

| Test ID | İlgili UC & Kalite Faktörü | Test Edilen Varsayım / Risk | Sınır Değeri (*Boundary*) ve Tetikleyici Koşul (*Trigger*) | Beklenen Savunmacı Sistem Davranışı (*Pass Kriteri*) |
| :--- | :--- | :--- | :--- | :--- |
| **TST-01** | `UC-01` Bütünlük (*Integrity*) | *Varsayım:* JWT doğrulanması tek başına yeterlidir yanılgısı (IDOR zafiyeti). | **Tetikleyici:** Şirket A (`company_id=1`) kullanıcısının token'ı ile Şirket B'nin (`company_id=2`) cüzdanı (`wallet_id=99`) için `GET` ve `POST` çağrısı yapılması. | İstek veritabanı verisini döndürmeden **`403 Forbidden`** ile reddedilmeli ve `audit_logs` tablosuna ihlal kaydı düşmelidir. |
| **TST-02** | `UC-04` Doğruluk (*Correctness*) | *Varsayım:* İstemci butonu devre dışı bırakmak çift yüklemeyi önlemeye yeter yanılgısı. | **Tetikleyici:** Aynı `Idempotency-Key` ve `5.000 ₺` tutar ile aynı anda **20 paralel HTTP POST** isteği gönderilmesi. | Yalnızca **1 işlem** bakiyeyi `+5.000 ₺` artırmalı; diğer 19 istek mükerrer kayıt oluşturmadan aynı işlem sonucunu dönmelidir. |
| **TST-03** | `UC-07` Güvenilirlik (*Reliability*) | *Varsayım:* `if balance >= amount` kontrolü Python'da yapılırsa bakiye eksiye düşmez yanılgısı (YZ'nin en sık yaptığı hata!). | **Sınır & Tetikleyici:** Bakiyesi tam **`10.000 ₺`** olan cüzdandan aynı milisaniyede iki ayrı iş parçacığıyla **`8.000 ₺`** ve **`8.000 ₺`** transfer başlatılması. | `SELECT ... FOR UPDATE` kilidi sayesinde ilk işlem bakiyeyi `2.000 ₺`'ye düşürmeli; ikinci işlem **`400 Insufficient Balance`** almalı; bakiye asla `-6.000 ₺` olmamalıdır. |
| **TST-04** | `UC-07` Hayatta Kalabilirlik (*Survivability*) | *Varsayım:* İki cüzdanı kilitlemek deadlock yaratmaz yanılgısı. | **Tetikleyici:** Aynı anda Bayi 1 $\rightarrow$ Bayi 2'ye ve Bayi 2 $\rightarrow$ Bayi 1'e paralel transfer gönderilmesi. | Cüzdanlar `ORDER BY wallet_id ASC` sırasıyla kilitlendiği için **0 Deadlock** oluşmalı ve her iki işlem hatasız tamamlanmalıdır. |
| **TST-05** | `UC-10` Verimlilik & Bütünlük | Sıklık (*Velocity*) kuralı sınır değer doğrulaması. | **Sınır Değerleri:** 10 dakikalık pencerede aynı bayiden sırasıyla **4. işlem, 5. işlem (üst sınır) ve 6. işlem (eşik aşımı)** gönderilmesi. | 4. ve 5. işlemler `200 OK (SUCCESS)` almalı; **6. işlem** tutarı `1.00 ₺` dahi olsa `< 100 ms` içinde **`429 Velocity Rule Violated`** ile reddedilmelidir. |
| **TST-06** | `UC-11` & `UC-08` Bütünlük | Tekil limit, çift onay eşiği ve negatif tutar sınırları. | **Sınır Değerleri:** Tutar = `-0.01 ₺`, `0.00 ₺`, `50.000,00 ₺` (doğrudan limit), `50.000,01 ₺` (Maker-Checker eşiği), `100.000,01 ₺` (üst tavan aşımı). | `<= 0` tutarlar `422`; `50.000 ₺` doğrudan `SUCCESS`; `50.000,01 ₺` bloke bakiyeye alınıp `PENDING_APPROVAL`; `> 100.000 ₺` ise `403 Limit Exceeded` dönmelidir. |
| **TST-07** | `UC-14` Bütünlük & Doğruluk | Denetim izinin silinemezliği ve gün sonu mutabakatı. | **Tetikleyici:** Veritabanında `DELETE FROM ledger_entries` veya `UPDATE ledger_entries` komutu çalıştırılması ve gün sonu mutabakat servisinin tetiklenmesi. | Veritabanı trigger'ı silme/güncelleme komutunu reddetmeli ve mutabakat servisi 50 bayide **`%0` sapma (`RECONCILED_OK`)** dönmelidir. |

---

## 4. Tasarımdan İtibaren Güvenlik (*Security-by-Design*) ve Risk Değerlendirmesi

Hocanın *"Risk değerlendirmesinde güvenliği, bir şeyler ters gittikten sonra eklenen bir yama olarak değil, baştan verilen bir tasarım kararı olarak ele alın"* yönergesi doğrultusunda PayGuard'da güvenlik kararları kodlamadan önce mimariye gömülmüştür:

| Risk No | Tehdit & Zafiyet Tanımı (STRIDE) | Risk Boyutu ($\text{Hasar} \times \text{Olasılık}$) | Baştan Verilen Mimari Tasarım Kararı (*Security-by-Design*) | Galin RYE (Önleme – Erken Tespit – Çözüm/Azaltma) |
| :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | **Eşzamanlı Yarış Koşulu (*Race Condition*) ile Çift Harcama ve Eksi Bakiye** *(Tampering)* | **Kritik Risk** *(Çok Yüksek Finansal Hasar $\times$ Yüksek Olasılık)* | Bakiye hiçbir zaman uygulama belleğinde hesaplanıp yazılmaz; veritabanı seviyesinde sıralı `SELECT ... FOR UPDATE` satır kilidi ve `CHECK (balance >= 0)` şema kısıtı tasarımın temelidir. | **Önleme:** Sıralı satır kilidi + ACID.<br>**Erken Tespit:** Kapı 3 paralel yarış testleri + gün sonu mutabakatı (`UC-14`).<br>**Çözüm:** Hata anında otomatik `ROLLBACK` (*Fail-Safe*). |
| **RSK-02** | **Yetkisiz / Sahte IBAN'a Para Kaçırılması** *(Elevation of Privilege)* | **Yüksek Risk** *(Yüksek Hasar $\times$ Orta-Yüksek Olasılık)* | Bayi transfer ekranında ve API şemasında serbest alıcı IBAN/hesap alanı **tasarımdan kaldırılmıştır**; yalnızca merkez onaylı `whitelisted_accounts` tablosundaki ID'lere transfer yapılabilir (`UC-03`). | **Önleme:** Zorunlu *Whitelist* mimarisi.<br>**Erken Tespit:** Whitelist dışı denemelerin anında `audit_logs`'a düşmesi.<br>**Çözüm:** `> 50.000 ₺` işlemlerde **Çift Onay (*Maker–Checker*, `UC-08`)**. |
| **RSK-03** | **Şirketler Arası (*Cross-Tenant*) Veri Sızıntısı** *(Information Disclosure)* | **Yüksek Risk** *(Yıkıcı İtibar/KVKK Hasarı $\times$ Orta Olasılık)* | Tüm tablolarda `company_id` zorunlu yabancı anahtardır; `company_id` değeri istemciden parametre olarak **alınmaz**, yalnızca imzalı `JWT` oturumundan okunarak middleware tarafından sorguya zorunlu enjekte edilir. | **Önleme:** JWT tabanlı zorunlu `company_id` sorgu izolasyonu.<br>**Erken Tespit:** `TST-01` otomatik cross-tenant sızma testleri.<br>**Çözüm:** İhlal girişiminde oturumu sonlandırma ve güvenlik alarmı. |
| **RSK-04** | **Ele Geçirilmiş Bayi Hesabından Hızlı Kasa Boşaltma** *(Denial of Service / Fraud)* | **Yüksek Risk** *(Yüksek Hasar $\times$ Orta Olasılık)* | Transfer servisinin önüne **Kural Tabanlı Risk Motoru** yerleştirilmiştir: **Son 10 dakikada $\ge 5$ başarılı işlem** sınırı (`UC-10`) ve tekil/günlük limitler (`UC-11`) para çıkmadan önce senkron çalışır. | **Önleme:** Tekil/günlük yetki tavanları.<br>**Erken Tespit:** 10 dk / 5 işlem *Velocity* kuralı.<br>**Çözüm:** Ardışık 3 ihlalde cüzdanı otomatik dondurma (**Auto-Freeze, `UC-12`**). |
| **RSK-05** | **İç Tehdit veya Hata ile Geçmiş Kayıtların Silinmesi** *(Repudiation / Tampering)* | **Yüksek Risk** *(Yüksek Denetim Hasarı $\times$ Düşük-Orta Olasılık)* | Muhasebe hareketleri (`ledger_entries`) ve denetim izi (`audit_logs`) **Append-Only (Sadece Ekleme)** olarak tasarlanmıştır; düzeltmeler silerek değil **Ters Kayıt (*Reversal*, `UC-06`)** ile yapılır. | **Önleme:** DB seviyesinde `UPDATE/DELETE` yasağı + hash zinciri.<br>**Erken Tespit:** Gün sonu otomatik bakiye–defter mutabakatı (`UC-14`).<br>**Çözüm:** Uyuşmazlık anında ilgili cüzdanı karantinaya alma. |

---

## 5. Hafta 4 Resmi Şablonuna Uygun DIR (Yapay Zeka Kullanım) Beyan Formu

---

### YAPAY ZEKA KULLANIM BEYANI
- **Ders / Çalışma Adı:** YAZ401 Yazılım Kalite Standartları — PayGuard Dönem Projesi (Faz 1 & Faz 2)
- **Öğrenci / Ekip Üyeleri:** Fatih Korkmaz (Koordinatör), Kişi 2, Kişi 3, Kişi 4, Kişi 5
- **Tarih:** 12.11.2026

---

#### Görev / İş Paketi 1: Çok Kiracılı Veri Modeli, Eşzamanlılık Korumalı Transfer (`UC-07`) ve Risk Motoru (`UC-10`) Tasarımı & Prototiplemesi
- **İlgili Ekip Üyeleri:** Fatih Korkmaz ve Tüm Ekip
- **Görev İçin Belirlenen YZ Kullanım Sınırı:** **Yeşil (Belirlenen Kapsamda Kullanım Serbest)** — *Mimari kararlar, veri güvenliği ve nihai kod/test onayı devredilemez insan sorumluluğundadır.*

##### Süreç Özeti
Bu iş paketinde `Claude 3.5 Sonnet` ve `Cursor IDE` araçlarından; `PostgreSQL` çok kiracılı tablo şemalarının, `FastAPI` atomik transfer servisinin ve eşzamanlılık (*concurrency*) test betiklerinin oluşturulmasında yararlanılmıştır. Yapay zekaya bağlam olarak PayGuard'ın 50 bayili B2B cüzdan kısıtları ve negatif yönergeler verilmiş; modelin ilk ürettiği kilitsiz/naif bakiye sorguları reddedilerek sıralı `SELECT ... FOR UPDATE` satır kilidi ve `Idempotency-Key` yapısı eklettirilmiştir. Üretilen tüm kodlar yerel `Docker` konteynerinde paralel yarış testleriyle bizzat ekibimizce doğrulanmıştır.

##### Kontrol Listesi Dayanaklı Puan Gerekçeleri

- **D — Discover: 5 / 5**
  İşe başlamadan önce YZ'ye *"Kıdemli Finansal Backend ve Yazılım Kalite Mimarı"* rolü ile `FastAPI + PostgreSQL` teknik beklentileri net olarak tanımlanmıştır **(A1, A2)**. 50 bayili B2B cüzdan bağlamı, McCall kalite hedefleri ve kabul kriterleri (`%0` mükerrerlik, `%0` eksi bakiye, `< 100 ms` sıklık kontrolü) istemde sunulmuştur **(A3, A6)**. Modelin kilitsiz `SELECT` ile bakiye okumaması, geçmiş hareket satırlarında `UPDATE/DELETE` kullanmaması ve serbest IBAN girişine izin vermemesi **negatif kısıtlar** olarak açıkça belirtilmiştir **(A4)**. Görevin karmaşıklığına uygun akıl yürütme kapasiteli model seçilmiştir **(A5)**. **İstemlere hiçbir gerçek şirket, bayi, müşteri veya kişisel finansal veri ya da gizli API anahtarı kesinlikle dahil edilmemiş, tamamen sentetik şema kullanılmıştır (A7 — KVKK ve Veri Hijyeni Zorunluluğu)**. Mimari onay ve güvenlik sınırları insan kararında tutulmuştur **(A8, A9, A10, A11)**.

- **I — Interact: 4 / 5**
  Modelin ilk ürettiği transfer fonksiyonunda yalnızca `if wallet.balance >= amount:` kontrolü yaptığı ve iki cüzdanı rastgele sırayla kilitlediği fark edilerek ilk çıktı doğrudan kabul edilmemiştir **(B1)**. Model ile 3 tur boyunca teknik geri bildirim döngüsü yürütülmüştür **(B2)**. **Stratejik Sürtünme Noktasında** modelin naif yaklaşımı reddedilmiş; *"İki paralel istek aynı anda gelirse bu kod eksi bakiyeye düşer ve rastgele kilit sırası deadlock yaratır; cüzdan ID'lerini `ORDER BY wallet_id ASC` ile sıralayarak `SELECT ... FOR UPDATE` kilidi kur ve `IntegrityError` durumunda `ROLLBACK` ekle"* yönlendirmesiyle kod yeniden yapılandırılmıştır **(B3)**. Ayrıca sıklık kuralı (`son 10 dk >= 5 işlem`) için farklı indeksleme alternatifleri sorgulanmıştır **(B4, B5)**. *(Not: Otonom ajan zinciri kullanılmadığı için `B6` uygulanabilir değildir [N/A]; farklı LLM aileleri çapraz karşılaştırılmadığı için 5 yerine 4 puan verilmiştir).*

- **R — Review: 5 / 5**
  YZ'nin önerdiği `PostgreSQL` kilit ve izolasyon davranışları resmi `PostgreSQL 16` ve `FastAPI` dokümantasyonundan birincil kaynak olarak teyit edilmiş, var olmayan/uydurma parametreler temizlenmiştir **(C1, C2)**. **Yapay zekanın kendi yazdığı birim testlerinin yeşil yanmasına güvenilmemiş ("Otomatik Doğrulama İllüzyonuna" düşülmemiştir — C4)**; üretilen kod yerel `Docker` ortamında ayağa kaldırılarak `10.000 ₺` bakiyeli cüzdana aynı milisaniyede iki adet `8.000 ₺` paralel istek gönderen çok iş parçacıklı testle bizzat sınanmış ve ikinci isteğin `400 Insufficient Balance` ile reddedildiği kanıtlanmıştır **(C3)**. Kodlar ekibimizin katmanlı mimarisine ve isimlendirme standartlarına uygun olarak yeniden düzenlenmiş **(C5)** ve her bir ekip üyesi kendi modülündeki tasarım kararlarını derste sözlü olarak savunabilecek tam hakimiyeti edinmiştir **(C6, C8)**. *(Not: Otonom ajan kullanılmadığı için `C7` N/A'dır. PayGuard görev-kritik bir finansal sistem olduğundan **$R \ge 4$ Gözden Geçirme Barajı** eksiksiz karşılanmıştır).*

##### DIR Skoru ve Değerlendirme
$$\text{D} = 5 \quad \text{I} = 4 \quad \text{R} = 5$$
$$\text{DIR} = \text{Floor}(0.8 \times 5 \times 4 \times 5) = \text{Floor}(80.0) = \textbf{80}$$
- **Bant:** **Bant 4 (61 – 100: Üst Düzey Sorumluluk / Örnek Seviye)**
- **Değerlendirme:** Üç boyutta da güçlü insan yönetişimi, veri hijyeni (KVKK uyumu) ve bağımsız yerel doğrulama ($R=5 \ge 4$) sağlanmıştır.

##### Öğrenmeyi Destekleme Soruları
1. **Ne öğrendim veya daha iyi anladım?**  
   Finansal cüzdan sistemlerinde uygulama katmanındaki `if` kontrolünün eşzamanlı isteklerde (*race condition*) hiçbir koruma sağlamadığını; veri doğruluğu ve bütünlüğü için veritabanı seviyesinde sıralı satır kilitleme (`SELECT ... FOR UPDATE`), `CHECK (balance >= 0)` kısıtı ve `Idempotency-Key` tekilleştirmesinin zorunlu olduğunu kavradık.
2. **Hangi hatayı/eksikliği fark ettim; nasıl ve neden düzelttim?**  
   YZ'nin ilk ürettiği transfer kodunda A bayisinden B'ye ve B bayisinden A'ya aynı anda transfer geldiğinde karşılıklı kilitlenme (*deadlock*) oluşacağını ve sıklık (*velocity*) sorgusunun indekssiz olduğu için 100.000 kayıtta yavaşlayacağını fark ettik. Kilitleri `wallet_id ASC` sırasına bağlayarak deadlock'u önledik ve `(dealer_id, created_at, status)` bileşik indeksiyle sıklık kontrolünü `< 20 ms` seviyesine indirdik.
3. **YZ desteği olmadan neyi açıklayabilir veya uygulayabilirim?**  
   Çok kiracılı (`company_id`) izolasyon mimarisini, ACID işlem ve satır kilitleme mantığını, McCall kalite faktörlerinin nicel metriklere dönüştürülmesini, 4 seviyeli kalite kapısını ve kural tabanlı risk motorunun algoritmasını hiçbir YZ aracına bakmadan tahtada sıfırdan yazabilir ve savunabiliriz.

##### Sorumluluk Beyanı (Taahhütname)
*"Bu çalışmanın yürütülmesinde ve her türlü ürününün (kod, metin, veri, tasarım, finansal analiz) hazırlanmasında yararlandığım tüm yapay zeka araçlarını ve kullanım amaçlarımı şeffaflıkla beyan ettiğimi; yararlandığım yapay zeka araçlarını siber saldırı, canlılara veya çevreye zarar verme, yasadışı veya mesleki etik ilkelerin ihlali gibi kötü niyetli amaçlarla kullanmadığımı; çalışmanın ilgili mevzuat ve etik kodlara uygun olduğunu; çalışmada kullandığım YZ çıktıları için görevin niteliğine uygun bağımsız doğrulamalar yaptığımı ve tespit ettiğim sınırlılıkları belirttiğimi; çalışmaya kişisel/gizli/korumalı veri dahil etmediğimi; gerektiği takdirde bu çalışmadaki tüm süreçleri, YZ etkileşim adımlarımı, doğrulama yöntemlerimi ve ortaya çıkan nihai ürünü (artifact) değerlendirici otoriteye sözlü olarak savunabilecek durumda olduğumu; çalışmadaki YZ desteğinin, kendi katkılarımı açıklama, kullandığım çıktıları doğrulama ve bunların kullanımına ilişkin akademik ve etik sorumluluğumu ortadan kaldırmadığını kabul ve beyan ederim."*

- **Tarih:** 12 / 11 / 2026  
- **Adı Soyadı:** Fatih Korkmaz *(ve PayGuard Ekip Üyeleri)*
