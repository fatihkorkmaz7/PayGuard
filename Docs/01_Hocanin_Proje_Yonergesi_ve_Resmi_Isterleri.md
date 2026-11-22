# YAZ401 Yazılım Kalite Standartları — Hocanın Resmi Proje Yönergesi, Faz İsterleri ve DIR Kuralları

> **Ders:** YAZ401 Yazılım Kalite Standartları  
> **Öğretim Elemanı:** Dr. Öğr. Üyesi Selami Bağrıyanık  
> **Kaynak:** Resmi `Grup_Projesi` yönergesi, Faz 2 değerlendirme duyurusu ve Hafta 4 `İSTÜN DIR Rehberi V2` & `Yapay Zeka Kullanım Beyanı Şablonu` kurallarının eksiksiz Markdown derlemesidir.

---

## 1. Genel Proje Amacı ve Temel Kurallar

1. **Kalite Odaklı Ürün Geliştirme:** Dersin konusu olan **yazılım kalite standartları ve kalite güvencesi (SQA)** odağı ile ekip olarak çalışan, özgün bir yazılım ürünü/çözümü/uygulaması geliştirilmesi beklenmektedir.
2. **Yapay Zeka Kullanımı ve DIR Beyanı Zorunluluğu:**
   - Yazılımın kodlaması dahil **tüm aşamalarında** (*Analiz, Mimari, Tasarım, Kodlama, Test, Güvenlik, Dokümantasyon vb.*) ekibin seçeceği Yapay Zeka araçlarından faydalanılması beklenmektedir.
   - **Kritik Şart:** Tüm YZ kullanımlarının **DIR (Discover – Interact – Review)** çerçevesine göre puanlanması, kontrol listesi dayanak kodlarıyla (`A1–A11`, `B1–B6`, `C1–C8`) gerekçelendirilmesi ve resmi şablona uygun olarak beyan edilmesi zorunludur.
3. **Ekip Yapısı ve İşbirliği:**
   - Ekip üyelerinin her birinin **somut bir görevi, modül sorumluluğu ve ölçülebilir katkısı** olmalıdır.
   - Proje kapsamındaki tüm işler ekip üyelerince dengeli ve işbirliği içinde paylaşılmalıdır (*İç Proje Tuzağına düşmemek için yazılı İç Anlaşma mantığıyla yürütülür*).
4. **Özgünlük ve Kopya Yasağı:**
   - Oluşturulan gereksinimler, mimari tasarım, kullanım senaryoları ve uygulama kodu **kesinlikle doğrudan bir yerden kopyala-yapıştır olmamalı**, ekibin kendi özgün üretimi olmalıdır.
   - Mevcut ürün veya uygulamalardan yalnızca fikir/başlangıç noktası olarak esinlenilebilir ve yararlanılan tüm kaynaklar (YZ araçları dahil) **Kaynakça (References)** bölümünde açıkça belirtilmelidir.
5. **Repo Erişimi ve Çalıştırılabilirlik Şartı:**
   - Projenin **GitHub repo bağlantısı** ve uygulamanın **nasıl çalıştırılıp test edilebileceği** (*kurulum, Docker/ortam adımları, örnek kullanıcı girişleri*) proje raporuna açıkça yazılmalı ve ders hocasının erişimine açık olmalıdır. Erişim izni olmayan projeler değerlendirme dışı kalır.
6. **Rapor Formatı ve Sınav Bağlantısı:**
   - Dönem sonu proje raporu referanslar dahil **maksimum 20 sayfa** olmalıdır ve Blackboard sistemine son teslim tarihinden önce yüklenmelidir.
   - Rapor yazımı son haftalara bırakılmamalı, her faz ilerledikçe kademeli olarak oluşturulmalıdır.
   - **Sınav Etkisi:** Vize ve Final sınavlarında proje kapsamında ders konularıyla birleştirilmiş **ikişer soru** sorulması planlanmaktadır.

---

## 2. Projenin 5 Fazı ve Resmi İsterleri (Kademeli İlerleyiş)

Proje dönem boyunca her 2–3 haftada bir ilerleyen **5 ardışık fazdan** oluşur. Her fazın çıktıları zaman içinde gözden geçirilerek (*review*) iyileştirilmeye açıktır.

### 🔹 Faz 1: Ekiplerin Kurulumu ve Ortamların Oluşturulması (%5)
1. **Alt Çıktı i (Ekip ve Görev Dağılımı):** Ekiplerin kurulması, her bir ekip üyesinin somut görevlerinin, sorumluluk alanlarının ve yapacağı katkıların belirlenmesi.
2. **Alt Çıktı ii (Tech Stack, Araç Seti ve Süreç):** Seçilen teknoloji yığını (*programlama dilleri, çatılar, veritabanı, altyapı*), YZ araç seti, iş yapış süreci (**Scrum, Kanban vb.**) ve proje zaman planının belirlenmesi.
3. **Alt Çıktı iii (Proje Konusu ve Gereksinimler / Kapsam):** Çözülecek problemin, sistem kapsamının ve fonksiyonel gereksinimlerin (**kişi başı en az 1 yapılandırılmış Use Case** olacak şekilde) belirlenmesi.

---

### 🔹 Faz 2: Stratejik Kalite ve Kontrat Planlaması (%5)
1. **Alt Çıktı i (Faz 1 Çıktılarının Gözden Geçirilmesi ve İyileştirilmesi):**
   - Gereksinimler başta olmak üzere tüm Faz 1 çıktılarının gözden geçirilmesi (*review*) ve iyileştirilmesi.
   - Gereksinimlerin yalnızca fonksiyonel ("Ne" yapacağı) açıdan değil, **McCall ve alternatif yazılım kalite faktörlerine dayanan non-fonksiyonel gereksinimler ("Nasıl" çalışacağı)** açısından da irdelenmesi.
   - **Hocanın Faz 2 Özel İsteri:** Her kalite gereksinimi **doğru kalite faktörünü adlandırmalı**, **ölçülebilir (nicel/sayısal) olmalı** ve **tüm ekip tarafından kabul edilmiş (İç Kontrat)** olmalıdır. Ayrıca mevcut fazda **ertelenen kalite faktörleri de riski ve gelecekteki tetikleyici koşuluyla birlikte** kayıt altına alınmalıdır.
2. **Alt Çıktı ii (Kalite Kapılarının Tanımlanması ve Test Planının Oluşturulması):**
   - **Hocanın Faz 2 Özel İsteri:** Yapay zeka destekli geliştirmede darboğaz artık kod üretimi değil, **gözden geçirme ve doğrulamadır**. Kalite kapıları (*Quality Gates*) ve test planı bu doğrulama darboğazı üzerine kurulmalıdır.
   - Test planı; **sınır değerlerini (*boundary values*)**, **tetikleyici koşulları (*trigger conditions*)** ve **yeniden kullanılan (*code reuse*) ya da YZ ile üretilen her bileşenin varsayımlarını** kapsamalıdır.
3. **Alt Çıktı iii (Tasarımdan İtibaren Güvenlik — *Security-by-Design* ve Risk Değerlendirmesi):**
   - **Hocanın Faz 2 Özel İsteri:** Güvenlik zayıflıklarının önlenmesi amacıyla risk değerlendirmesi ($\text{Risk} = \text{Hasar Şiddeti} \times \text{Olasılık}$ ve *Önleme – Erken Tespit – Çözüm/Azaltma [RYE]*) yapılması.
   - Güvenlik, bir şeyler ters gittikten sonra eklenen bir **"yama" olarak değil**, daha mimari tasarım aşamasında baştan verilen bir **tasarım kararı (*Security-by-Design*)** olarak ele alınmalıdır.
4. **Alt Çıktı iv (DIR Taslak Beyan Formu ve İlerleme Değerlendirmesi):**
   - Projede yapay zekanın nasıl yönlendirildiğini ve doğrulandığını gösteren **DIR (YZ) Beyan Formu** taslağının hazırlanması.
   - Mevcut ilerlemenin, karşılaşılan teknik/süreçsel sorunların ve zorlanılan konuların şeffaf biçimde ortaya konulması.

---

### 🔹 Faz 3: Kalite Odaklı Tasarım ve Geliştirme (%10)
1. **Alt Çıktı i:** Faz 2 çıktılarının gözden geçirilmesi ve iyileştirilmesi.
2. **Alt Çıktı ii:** Mimari ve tasarım seçeneklerinin oluşturulması, teknik kararların gerekçeleriyle verilmesi, gözden geçirilmesi ve iyileştirilmesi.
3. **Alt Çıktı iii:** Uygulama kodlamasının gerçekleştirilmesi, **kod gözden geçirmelerinin (*Peer Review / Code Inspection*)** yapılıp tespit edilen kusurların (*Software Fault*) iyileştirilmesi.

---

### 🔹 Faz 4: Sistematik Test ve Kalite Güvencesi (%10)
1. **Alt Çıktı i:** Faz 3 çıktılarının gözden geçirilmesi ve iyileştirilmesi.
2. **Alt Çıktı ii:** **Beyaz Kutu (*White-Box*)**, **Kara Kutu (*Black-Box*)**, **Kullanıcı Kabul (*UAT*)**, eşzamanlılık ve güvenlik testlerinin yeterli seviyede yapılması ve tespit edilen hataların düzeltilmesi.
3. **Alt Çıktı iii:** Modül bazında **McCabe Döngüsel Karmaşıklığının (*Cyclomatic Complexity*)** hesaplanması, yorumlanması ve yüksek karmaşıklıklı modüllerin sadeleştirilmesi.
4. **Alt Çıktı iv:** Devreye alım (*deployment*) ve duman testi (*smoke test*) süreçlerinin gerçeklenmesi.

---

### 🔹 Faz 5: Proje Dokümanının Teslimi ve Son Değerlendirmeler
1. **Alt Çıktı i:** Faz 4 çıktılarının gözden geçirilmesi ve iyileştirilmesi.
2. **Alt Çıktı ii:** İlk dört fazın tüm çıktılarının son haline getirilerek nihai rapor olarak teslim edilmesi; çalışan uygulamanın **canlı demo** olarak sunulması ve kalite odağıyla **öğrenilen derslerin / yaşanan zorlukların her bir ekip üyesi tarafından** paylaşılması.

---

## 3. DIR (Discover – Interact – Review) Beyan Kuralları Özeti

Projede kullanılan her yapay zeka desteği için raporun DIR bölümünde şu kurallara uyulması zorunludur:
1. **Formül:** $\text{DIR Skoru} = \text{Floor}(0.8 \times D \times I \times R)$ *(0–100 tam sayı ölçeği; `(1,1,1) = 0`)*.
2. **Kontrol Listesi Kodları:**
   - **D (Discover — 1..5):** `A1` (Rol/görev), `A2` (Teknik beklenti), `A3` (Bağlam), `A4` (Negatif kısıtlar), `A5` (Model seçimi), `A6` (Kabul kriterleri), **`A7` (Veri hijyeni / KVKK — Zorunlu)**, `A8` (Devredilemez insan kararı sınırı), `A9` (Zararsızlık/yetki sınırı), `A10` (Etik/mevzuat), `A11` (Önyargı kontrolü).
   - **I (Interact — 1..5):** `B1` (İlk çıktıyı sorgulama), `B2` (Çok turlu yönlendirme), `B3` (Hatalı öneriyi reddetme / *Stratejik Sürtünme*), `B4` (Alternatif istem/yaklaşım karşılaştırma), `B5` (Biçim/içerik dengesi), `B6` (Otonom ajan akışında *Human-in-the-Loop* ara onay noktaları).
   - **R (Review — 1..5):** `C1` (Birincil kaynak doğrulaması), `C2` (Halüsinasyon/uydurma API temizliği), `C3` (Yerel ortamda bağımsız çalıştırma ve birim/sınır testi), **`C4` (Otomatik YZ doğrulama illüzyonuna düşmeden insan zihniyle epistemik onay)**, `C5` (Özgün mimariye entegrasyon), `C6` (Sözlü savunabilirlik), `C7` (Ajan yan etki kontrolü), `C8` (Kapsayıcılık/önyargı denetimi).
3. **Mutlak Veto Kuralları:**
   - **Görev-Kritik Yazılımda $R \ge 4$ Barajı:** Finansal ödeme sistemi gibi görev-kritik (*mission-critical*) modüllerde $R < 4$ ise toplam skor kaç olursa olsun çalışma veto edilir.
   - **KVKK ve Veri Gizliliği Vetosu:** İstemlere gerçek kişisel/kurumsal gizli veri veya şifre/API anahtarı konulursa $D=1$ sayılarak veto edilir.

---

## 4. Resmi Dönem Sonu Proje Raporu Taslağı (Maks. 20 Sayfa)

Hocanın yönergede belirlediği zorunlu rapor iskeleti:
1. **Ekip Üyeleri ve Katkıları** *(Kim, hangi çıktıya ve modüle ne katkı sağladı?)*
2. **Faz 1 Çıktıları** *(Alt Çıktı 1, Alt Çıktı 2, Alt Çıktı 3)*
3. **Faz 2 Çıktıları** *(Gereksinim İyileştirmeleri, Ertelenen Faktörler, Kalite Kapıları, Test Planı, Security-by-Design Risk Değerlendirmesi)*
4. **Faz 3 Çıktıları** *(Mimari Seçenekler, Teknik Kararlar, Kodlama ve Kod Gözden Geçirme Bulguları)*
5. **Faz 4 Çıktıları** *(Beyaz Kutu, Kara Kutu, Kullanıcı Testleri, McCabe Döngüsel Karmaşıklık Hesapları ve Devreye Alım)*
6. **Faz 5 Çıktıları** *(Genel İyileştirmeler, Öğrenilen Dersler, Yaşanan Zorluklar ve Repo/Çalıştırma Kılavuzu)*
7. **DIR Yöntemi ile Detaylı YZ Kullanımının Açıklanması ve Skorlanması** *(İş paketi bazlı DIR beyanları, A-B-C kodları, öğrenme soruları ve imzalı sorumluluk taahhütnamesi)*
8. **Referanslar ve Ekler**
