# PayGuard — Faz 3 Sınıf Sunumu ve Arayüz Anlatım Kılavuzu

> **Ders:** YAZ401 Yazılım Kalite Standartları (SQA) — Dr. Öğr. Üyesi Selami Bağrıyanık  
> **Proje:** **PayGuard** — Çok Kiracılı (Multi-Tenant) B2B Bayi Cüzdanı ve Merkezi Ödeme Yönetim Platformu  
> **Ekip:** Fatih Korkmaz · Emre İleri · Ömer Faruk Karageriş · Yusuf Dünya · Yusuf Aykut  
> **Hocanın Ana Beklentisi:** *"Demonun tamamlanmış bir ürün olması gerekmiyor; asıl görmek istediğim, **kalite odaklı tasarım kararlarınızın koda ve ürüne nasıl yansıdığı.**"*

---

## 1. Ürünü En İyi Şekilde Anlatma: PayGuard Nedir? Bayiler ve Para Akışı Nasıl İşler?

> **Tek Cümlelik Özet:** *"PayGuard, 50 bayili şirketlerdeki dağınık nakit ve havale riskini ortadan kaldıran; her kuruşun izinli hesap, risk motoru, çift onay ve silinemez muhasebe defterinden geçtiği kapalı devre bir kurumsal cüzdan platformudur."*

### A. Sistemde Bayiler ve Ücret / Bakiye Kısmında Ne Oluyor?
Örnek şirketimiz **MegaGross Perakende A.Ş.** ve Türkiye genelinde ona bağlı **50 farklı şube/bayi** var (Kadıköy, Beşiktaş, Alsancak vb.). Sistemde her bayinin kendine ait dijital bir kurumsal cüzdanı bulunur ve bu cüzdanda **2 ayrı tutar** izlenir:
- **Kullanılabilir Bakiye:** Bayinin anında harcayabileceği veya transfer edebileceği net tutar.
- **Bloke (Ayrılmış) Bakiye:** 50.000 TL üzeri bir transfer başlatıldığında, ikinci yetkili onaylayana kadar kenarda dondurulan tutar.

**Para akışı sistemde 4 net yoldan döner:**
1. **Bakiye Yükleme ve Toplu Dağıtım:** Merkez tüm 50 bayiye tek seferde bütçe dağıtabilir **veya** bayiler Sanal POS (kredi kartı + 3D Secure) ile kendi cüzdanlarına bakiye yükleyebilir.
2. **İzinli Hesaplara (Whitelist) B2B Transfer:** Bayi; merkeze, tedarikçiye veya başka bir şubeye para gönderirken **serbest IBAN yazamaz**. Yalnızca merkezin önceden onayladığı güvenli hesap listesinden seçim yapabilir.
3. **Çift Onay (Maker–Checker):** Tutar **50.000 TL altındaysa** (ve risk kurallarından geçerse) anında karşıya geçer. **50.000 TL üzerindeyse** tutar bloke edilir; ikinci yetkili onaylayınca karşıya geçer, reddederse göndericiye geri döner.
4. **Hatalı İşlemde Ters Kayıt (Reversal):** Yanlış tutar yüklendiyse geçmiş kayıt **asla silinmez**; muhasebedeki gibi ters yönde iade kaydı atılarak bakiye düzeltilir.

### B. Gerçek Hayatta Neyi Çözüyoruz?
Çok şubeli şirketler ödemelerini geleneksel banka havalesi, elden nakit veya dağınık şirket kartlarıyla yürüttüğünde 5 büyük kriz yaşar:
1. **Yetkisiz / Yanlış Hesaba Para Kaçışı:** Bayi personeli yanlış veya onaylanmamış üçüncü şahıs IBAN'larına para gönderebilir.
2. **Çifte Çekim / Çifte Yükleme:** İnternet yavaşlayıp "Gönder" butonuna iki kez basılınca para iki kez kesilebilir.
3. **Eksi Bakiye (Çift Harcama):** Aynı cüzdandan aynı saniyede iki cihazdan işlem yapılırsa hesap eksiye düşebilir.
4. **Hızlı Kasa Boşaltma (Dolandırıcılık):** Şifresi çalınan bir hesaptan dakikalar içinde peş peşe işlemlerle bütün bakiye boşaltılabilir.
5. **Kayıt Silme ve Mutabakat Kaosu:** Gün sonunda "50 bayide toplam kaç lira olmalıydı, bir kayıt silindi mi?" sorusunu Excel'de takip etmek imkânsızlaşır.

### C. PayGuard Olarak Ne Sunuyoruz? (Kim Ne Kazanıyor?)
- **Merkez Finans Ekibine:** 50 bayinin toplam bakiyesini ve bloke tutarlarını tek ekrandan canlı izleme, şüpheli bayiyi tek tuşla dondurma, risk limitlerini yazılımcıya ihtiyaç duymadan canlı güncelleme ve gün sonunda **tek tuşla %0 sapmalı otomatik mutabakat**.
- **Bayi Ekiplerine:** Banka/EFT karmaşası olmadan kendi yetki sınırları içinde hızlı bakiye yükleme, yalnızca güvenli hesaplara hatasız transfer ve her işlem için anında **dijital dekont**.
- **Denetim ve Yönetim Ekiplerine:** Kim, ne zaman, kime, kaç TL gönderdi ve kim onayladı bilgisinin **silinemez SHA-256 güvenlik zinciriyle** kanıtlanabilir kaydı.

---

## 2. Hocanın İstediği 4 Temel Başlık (Basit, Anlaşılır ve Eksiksiz)

### Başlık 1: Faz 2 Çıktılarında Yaptığımız İyileştirmeler

Faz 2'de yazdığımız planları Faz 3'te gerçeğe dönüştürürken şu **4 net iyileştirmeyi** yaptık:

1. **Belirsiz Hedefleri Sayıya Döktük (İç Kontrat):**
   - *Eskiden:* "Sistem eşzamanlı işlemlerde tutarlı olmalı" diyorduk.
   - *Şimdi:* "Aynı anda gelen işlemlerde **%0 kayıp**, **%0 eksi bakiye**, **100 milisaniyenin altında risk kontrolü** ve gün sonunda **0 kuruş sapma**" şeklinde ölçülebilir kurallara bağladık.
2. **Kontrolleri En Başa Çektik (Shift-Left Kalite Kapıları):**
   - Hataları proje bitince aramak yerine daha kod yazarken yakalayan otomatik stil, tip ve güvenlik taramalarını devreye aldık. Çünkü yapay zekâ çağında asıl zorluk kod yazmak değil, **yazılanı doğrulamaktır**.
3. **Güvenliği Yama Değil Temel Yaptık (Security-by-Design):**
   - Faz 2'de kâğıt üzerinde yazdığımız tehditleri (kayıt silme, başka şirketin verisini görme, yetki aşımı) doğrudan veritabanı kurallarına ve giriş mekanizmasına gömdük.
4. **Ertelediğimiz Özelliklere Net Şart Koyduk (Ertelenen Kalite Faktörleri):**
   - Kapsam–Zaman–Kaynak dengesini korumak için şu an yapmadığımız 3 büyük özelliği *"ne zaman yapılacağı"* şartıyla kayıt altına aldık:
     - Çok bölgeli sunucu kümesi $\rightarrow$ **500 bayiyi geçince**
     - Ayrı arşiv veritabanı $\rightarrow$ **Aylık 10 milyon log satırını geçince**
     - Gerçek banka EFT/FAST bağlantısı $\rightarrow$ **İlk kurumsal pilot müşteride**

---

### Başlık 2: Mimari ve Tasarım Seçeneklerimiz & Verdiğimiz Teknik Kararlar

Her kritik noktada önce alternatifleri masaya yatırdık, sonra kalite açısından en doğru kararı seçtik:

1. **Aynı Anda Gelen Transferleri Nasıl Kontrol Edelim? (Reliability)**
   - *Seçenek 1 — Uygulama içi basit kilit:* Tek bilgisayarda çalışır ama sistem büyüyüp birden fazla sunucuya çıkınca bozulur. **Eledik.**
   - *Seçenek 2 — Harici önbellek (Redis) kilidi:* Ağ koparsa kilit ile veritabanı birbirinden kopabilir. **Eledik.**
   - *Seçtiğimiz Karar — Veritabanı Satır Kilidi:* Para zaten veritabanında durduğu için kilidi doğrudan veritabanında koyduk. İşlem iptal olursa kilit de otomatik açılır; bakiye asla eksiye düşmez.

2. **Farklı Şirketlerin Verilerini Nasıl Ayıralım? (Integrity & Security)**
   - *Seçenek 1 — Her şirkete ayrı veritabanı:* Yönetimi ve maliyeti çok yüksek. **Eledik.**
   - *Seçenek 2 — Şirket numarasını tarayıcıdan almak:* Kötü niyetli biri numarayı değiştirip başka şirketin verisini görebilir. **Eledik.**
   - *Seçtiğimiz Karar — Ortak Veritabanı + İmzalı Oturum Anahtarı (JWT):* Sistem, kullanıcının hangi şirkete ait olduğunu dışarıdan değil sadece girişte verilen imzalı kimlik kartından okur. Başka şirketin verisine erişim sıfırdır.

3. **Dolandırıcılık / Risk Kurallarını Nasıl Kuralım? (Flexibility)**
   - *Seçenek 1 — Kuralları kodun içine sabit yazmak:* Limit değişince yazılımcının kodu değiştirip sistemi yeniden başlatması gerekir. **Eledik.**
   - *Seçtiğimiz Karar — Canlı Yönetilebilir Kural Motoru (Strategy Mantığı):* Risk yöneticisi arayüzden 10 dakikadaki işlem sınırını veya günlük limiti anında değiştirir; sistem hiç durmaz.

4. **Hatalı Bir İşlem Yapılırsa Nasıl Düzeltelim? (Non-Repudiation)**
   - *Seçenek 1 — Hatalı kaydı silmek veya değiştirmek:* Muhasebede iz kaybolur, suistimale kapı açılır. **Eledik.**
   - *Seçtiğimiz Karar — Silinemez Defter + Ters Kayıt (Append-Only):* Hiçbir geçmiş kayıt silinemez; hata varsa yeni bir "iade/ters kayıt" eklenir ve her işlem kriptografik zincirle (SHA-256) birbirine mühürlenir.

5. **Proje Yapısını Nasıl Kurduk? (Maintainability & Testability)**
   - Ekranlar, API kapıları, iş kuralları ve veritabanı modelleri birbirinden tamamen ayrı katmanlara bölündü. Böylece bir yerde değişiklik yaparken diğer yerleri bozmuyoruz ve her kuralı tek başına test edebiliyoruz.

---

### Başlık 3: Kod Gözden Geçirmelerimiz (Peer Review) ve Yaptığımız İyileştirmeler

Ekip içinde birbirimizin işini kontrol ederken, canlıya çıksaydı büyük sorun yaratacak **3 kritik hatayı (Software Fault)** önceden yakalayıp düzelttik:

1. **Karşılıklı Transferde Kilitlenme (Deadlock) Hatası:**
   - *Ne Yakaladık?* Bayi A, Bayi B'ye para gönderirken aynı saniyede Bayi B de Bayi A'ya para gönderirse; ikisi de birbirinin cüzdanını beklediği için sistem kilitlenip işlemleri iptal ediyordu.
   - *Nasıl Çözdük?* Kim kime gönderirse göndersin, sistem cüzdanları her zaman **küçük numaradan büyük numaraya doğru sırayla** kilitleyecek şekilde kural koyduk. Böylece karşılıklı bekleme ihtimali tamamen ortadan kalktı.

2. **İnternet Yavaşlayınca Paranın İki Kez Kesilmesi (Çifte Çekim):**
   - *Ne Yakaladık?* Kullanıcı "Gönder" butonuna bastığında internet kesilip cevap geç gelirse ve tekrar basarsa, aynı para iki kez çıkıyordu.
   - *Nasıl Çözdük?* Her transfer denemesine tarayıcıda benzersiz bir "işlem bileti" (Idempotency Key) ürettik. Aynı biletle gelen ikinci istekte sistem yeni para kesmeden ilk işlemin sonucunu döndürüyor.

3. **Kendi İşlemini Onaylama Riski ve Mutabakat Sapması:**
   - *Ne Yakaladık?* 50.000 TL üzeri bir transferde sadece rol kontrolü yetmiyordu; yetkili kişi kendi başlattığı işlemi onaylayabiliyordu. Ayrıca ilk açılışta verilen bakiyeler hareket defterine yazılmadığı için gün sonu mutabakatı hatalı sapma veriyordu.
   - *Nasıl Çözdük?* **"Başlatan kişi ile onaylayan kişi asla aynı olamaz" (Görevler Ayrılığı)** kuralını zorunlu kıldık ve başlangıç bakiyelerinin tamamını deftere işleyerek mutabakatı **%0 sapmaya** getirdik.

---

### Başlık 4: Karşılaştığımız Sorunlar ve Zorlandığımız Konular

Geliştirme sürecinde bizi gerçekten uğraştıran **4 somut zorluk** ve bunları nasıl aştığımız:

1. **Ödeme Onayı Beklerken Cüzdanın Gereksiz Kilitli Kalması:**
   - *Sorun:* Sanal POS ile kredi kartı yüklerken 3D Secure onayı beklenirken cüzdan kilitli kalırsa sistem yavaşlıyordu.
   - *Çözüm:* Kart ve 3D Secure adımını kilidin dışına çıkardık; cüzdanı sadece onay geldikten sonra saliselik bir süre için kilitleyip bakiyeyi ekledik.

2. **"Son 10 Dakikada 5 İşlem" Kontrolünün Sistemi Yavaşlatması:**
   - *Sorun:* Her transferde geçmiş işlemlerin tamamı tek tek taranıp sayıldığı için veri büyüdükçe kontrol süresi uzuyordu (~140 milisaniye).
   - *Çözüm:* Veritabanına özel bir hızlandırma dizini (bileşik indeks) ekleyerek bu kontrolü **3 milisaniyeye** indirdik.

3. **Yapay Zekânın Yanıltıcı Çözüm Önermesi:**
   - *Sorun:* Eşzamanlı para çekme sorununu sorduğumuzda yapay zekâ, tek bilgisayarda çalışan ama gerçek kurumsal ortamda (çoklu sunucuda) çalışmayan basit bir bellek kilidi önerdi.
   - *Çözüm:* İlk cevabı sorgulayıp reddettik (**Stratejik Sürtünme**); bunun yerine tüm sunucularda geçerli olan veritabanı satır kilidini kendimiz kurgulayıp test ettik.

4. **Test Ortamı ile Gerçek Veritabanı Arasındaki Farklar:**
   - *Sorun:* Hızlı test etmek için kullandığımız hafif test veritabanı (SQLite), aynı anda 10 paralel istek atıldığında gerçek veritabanı (PostgreSQL) gibi davranmayıp bağlantı çakışması verdi.
   - *Çözüm:* Test yapımızı bu farkı yönetebilecek şekilde düzenledik ve tüm güvenlik/eşzamanlılık testlerimizin **(8/8 test)** sorunsuz geçmesini sağladık.

**Testte kullandığımız araçlar:** Backend API testlerini `pytest`, `pytest-asyncio` ve `httpx.AsyncClient` ile, her test için ayrılan geçici SQLite veritabanında çalıştırıyoruz (`cd backend && pytest -q`). Sekiz test; oturum açma, transfer, tekrarlı bakiye yükleme, işlem hız limiti, maker-checker onayı, mutabakat ve şirketler arası erişim sınırlarını kapsıyor. Frontend için ayrı bir test runner yapılandırılmadı; `npm run build` TypeScript kontrolü ve Vite üretim derlemesini çalıştırıyor.

---

## 3. Sorumlu Yapay Zekâ Kullanımı (DIR v2 Beyanı — Özet)

Finansal bir sistem yaptığımız için hocanın koyduğu **"Doğrulama puanı en az 4 olmalı ($R \ge 4$)"** ve **"Gerçek kişisel/şirket verisi paylaşılmamalı (KVKK)"** kurallarına tam uyduk:
- **Discover (`D5`):** Kuralları ve yasakları (*eksi bakiye yasak, kilitlenme yasak*) en baştan net verdik; gerçek kişi verisi yerine tamamen yapay örnek veriler kullandık.
- **Interact (`I4`):** Yapay zekânın ilk önerisini olduğu gibi almadık; hatalı kilitleme önerisini reddedip alternatifleri kıyasladık (**Stratejik Sürtünme**).
- **Review (`R5`):** Üretilen her kritik parçayı kendi bilgisayarımızda otomatik testlerle ve akran incelemesiyle doğruladık (**Epistemik Onay**).
- **Toplam Skor:** **80 / 100 (Band 4 — Yüksek Düzeyde Doğrulanmış İşbirliği)**.

---

## 4. Canlı Arayüz Demosu (Hiç Bilmeyen Biri İçin Ekran Ekran Anlatım)

Sınıfta uygulamayı açtığınızda sırayla şu ekranları gezip altındaki cümleleri söylemeniz yeterli:

### 1. Giriş Ekranı (`/login`) & Açılır-Kapanır Sol Menü
- **Ne Yapılır?** Önce **Fatih Korkmaz (Süper Admin)** kartına tıklanıp girilir; sol menünün daralıp ikon moduna geçtiği gösterilir.
- **Ne Söylenir?** *"Sistemde rol tabanlı erişim çalışıyor. Süper Admin girdiğinde tüm yönetim ekranlarını görebiliyor. Birazdan normal bayi kullanıcısıyla girdiğimizde bu menünün otomatik daraldığını göreceğiz."*

### 2. Yönetici Özeti (`/dashboard`)
- **Ne Görülür?** Üstte 4 canlı finansal özet kartı, altta renkli durum rozetleriyle son işlemler (`Başarılı`, `Onay Bekliyor`, `Risk Reddi`, `Reddedildi`, `Başarısız`).
- **Ne Söylenir?** *"Örnek verilerimizi gerçek bir finans ağındaki tüm olasılıkları gösterecek şekilde hazırladık. Yönetici tek ekranda hem onay bekleyenleri hem de risk motorunun durdurduğu şüpheli işlemleri görüyor."*

### 3. Bayiler ve Güvenli Alıcı Listesi (`/dealers`)
- **Ne Görülür?** 50 gerçekçi şube, üstte **Aktif / Dondurulan** filtreleri, sağ tarafta seçili bayinin **İzinli Alıcı Listesi (Whitelist)**.
- **Ne Söylenir?** *"Burada önleyici güvenliği görüyoruz. Merkez, şüpheli bir bayiyi tek tuşla dondurabiliyor ve bir bayinin sadece izinli hesaplara para göndermesini garanti altına alıyor."*

### 4. B2B Transfer Ekranı (`/transfers/new`) — *En Önemli Ekran*
- **Ne Yapılır?** Listeden izinli bir alıcı seçilir, tutara **`65.000`** yazılır $\rightarrow$ ekranda **sarı Maker-Checker uyarısı** çıkar $\rightarrow$ gönderilir $\rightarrow$ işlem **"Onay Bekliyor"** durumuna düşer.
- **Ne Söylenir?** *"Dikkat ederseniz serbest IBAN kutusu yok, sadece izinli alıcılar var. 50.000 TL'nin üzerine çıktığım anda sistem sarı uyarı verdi ve parayı karşıya hemen göndermek yerine bloke edip ikinci onaya yolladı. Arka planda ise aynı anda çift çekimi ve kilitlenmeyi önleyen tüm koruma katmanları çalıştı."*

### 5. Çift Onay Masası (`/transfers/approvals`)
- **Ne Yapılır?** Bekleyen işlem açılır; **[Onayla]** veya gerekçe kutulu **[Reddet]** butonları gösterilir.
- **Ne Söylenir?** *"Görevler Ayrılığı ilkesi gereği transferi başlatan kişi kendi işlemini onaylayamaz. Yetkili kişi onayladığında bloke para karşıya geçer; reddederse göndericinin hesabına geri döner."*

### 6. Sanal POS ile Bakiye Yükleme (`/payments/top-up`)
- **Ne Yapılır?** Kart önizlemesi ve gönderince açılan **3D Secure doğrulama penceresi** gösterilir.
- **Ne Söylenir?** *"Bayiler kredi kartıyla cüzdanlarına bakiye yükleyebiliyor. 3D Secure beklemesi sırasında cüzdanı kilitlemeyerek sistemin yavaşlamasını önledik."*

### 7. Canlı Risk Kuralları (`/risk-rules`)
- **Ne Görülür?** 6 canlı kural kartı (Tekil limit, Günlük limit, Çift onay eşiği, 10 dakikada 5 işlem sınırı, 3 ihlalde otomatik dondurma).
- **Ne Söylenir?** *"Risk yöneticimiz (**Emre İleri**) yazılımcıya ihtiyaç duymadan buradan limitleri ve dolandırıcılık kurallarını anlık değiştirebiliyor. 10 dakikada 6. işlem geldiğinde sistem tutar 1 TL bile olsa anında engelliyor."*

### 8. Raporlar, Mutabakat ve Denetim İzi (`/reports`)
- **Ne Yapılır?** 3 sekme gösterilir:
  1. **İşlem Geçmişi:** Bir satıra tıklayıp **Dijital Dekont** açılır.
  2. **Gün Sonu Mutabakatı:** **Mutabakat Çalıştır** butonuna basılıp **%0 sapma (Mutabık)** sonucu gösterilir.
  3. **Denetim İzi:** Değiştirilemez işlem geçmişi ve **SHA-256 güvenlik mührü** gösterilir.
- **Ne Söylenir?** *"Denetçimiz (**Ömer Faruk Karageriş**) salt okunur yetkiyle tüm hareketleri inceler. Mutabakat butonu 50 bayideki giren-çıkan parayla mevcut bakiyeyi kuruşu kuruşuna karşılaştırır. Geçmişten tek satır silinirse güvenlik zinciri kırılır ve anında tespit edilir."*

### 9. Kısa Kapanış Kanıtı (Normal Kullanıcı Farkı)
- **Ne Yapılır?** Çıkış yapılıp **Yusuf Aykut (Bayi Operatörü)** ile girilir.
- **Ne Söylenir?** *"Gördüğünüz gibi normal bayi kullanıcısı girdiğinde Risk Kuralları, Onay Masası ve diğer bayilerin yönetimi tamamen gizleniyor. Yetki izolasyonu hem arayüzde hem sunucuda tam çalışıyor."*

---

## 5. 5 Kişilik Ekip Sunum Paylaşımı (~1 Dakika / Kişi)

| Ekip Üyesi | Sistem Rolü | Sunumda Anlatacağı Bölüm |
| :--- | :--- | :--- |
| **Fatih Korkmaz** | `SUPER_ADMIN` | Ürünün özeti, **Faz 2 $\rightarrow$ Faz 3 iyileştirmeleri**, `/login`, `/dashboard`, `/dealers` |
| **Yusuf Dünya** | `DEALER_MANAGER` | **Mimari seçenekler (neden neyi seçtik?)**, **Deadlock & Çifte Çekim incelemesi**, `/transfers/new` |
| **Yusuf Aykut** | `DEALER_OPERATOR` | `/transfers/approvals` (Çift Onay), `/payments/top-up` (Sanal POS) ve normal kullanıcı rol farkı |
| **Emre İleri** | `RISK_ADMIN` | `/risk-rules` (Canlı Risk Motoru) ve **yaşanan zorluklar & çözümler** (hızlandırma, kilit süresi, YZ önerisi) |
| **Ömer Faruk Karageriş** | `AUDITOR` | `/reports` (Dekont, %0 sapmalı mutabakat, denetim izi), otomatik test kanıtı ve **DIR v2 (80 puan)** |
