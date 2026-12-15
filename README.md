# PayGuard — Çok Kiracılı B2B Bayi Cüzdanı ve Merkezi Ödeme Yönetim Sistemi

PayGuard, çok şubeli ve çok bayili kurumsal şirketlerin tüm bayilerini, cüzdan bakiyelerini ve ödeme akışlarını tek bir merkezden efektif, güvenli ve kural tabanlı biçimde yönetmesini sağlayan çok kiracılı bir B2B finansal kontrol platformudur.

- **Canlı Uygulama:** https://pay-guard-omega.vercel.app/

---

## Genel Bakış

Çok şubeli ve çok bayili kurumsal dağıtım ağlarında nakit akışının yönetimi, yalnızca para transferi gerçekleştirmekten ibaret değildir. Geleneksel yapılarda bayilerin serbest banka hesaplarına kontrolsüz transfer yapabilmesi, yüksek tutarlı işlemlerde ikinci bir onay mekanizmasının bulunmaması, ağ kesintilerinde aynı işlemin iki kez gerçekleşme riski ve geçmiş kayıtların sonradan değiştirilebilmesi ciddi finansal kayıplara ve denetim açıklarına yol açmaktadır.

**PayGuard**, bu yapısal sorunları baştan verilen mimari kararlarla çözmek üzere tasarlanmış çok kiracılı bir B2B finansal kontrol platformudur. Her kurumsal müşteri kendi izole veri alanında çalışır; genel merkez finans, risk ve denetim ekipleri tüm bayi ağını tek bir gösterge panelinden gerçek zamanlı olarak izler ve yönetir.

### Temel Yapı Taşları

1. **Merkezi Cüzdan Yönetimi ve Onaylı Alıcı Havuzu:** Genel merkez, tekil bakiye yükleme veya toplu dağıtım işlemleriyle tüm bayi ağına saniyeler içinde bakiye aktarır. Sistemde serbest IBAN girişi mimari olarak kapatılmıştır; bayiler yalnızca genel merkez tarafından doğrulanıp onaylanmış alıcı havuzundaki hesaplara transfer başlatabilir.
2. **Çift Onay Mekanizması ve Silinemez Ters Kayıt:** Belirlenen eşik değerinin üzerindeki yüksek tutarlı transferler doğrudan gerçekleşmek yerine bloke bakiye ile ikinci bir yetkilinin onay masasına düşer. Görevler ayrılığı ilkesi gereği işlemi başlatan kullanıcı kendi işlemini onaylayamaz. Onay reddedildiğinde bloke edilen tutar anında kullanılabilir bakiyeye iade edilir. Tamamlanmış hatalı işlemler ise veritabanından silinmez; muhasebe standartlarına uygun biçimde zıt yönlü ters kayıt oluşturularak düzeltilir.
3. **Dinamik Risk ve İşlem Hızı Motoru:** Her transfer isteği para çıkışı gerçekleşmeden önce gerçek zamanlı risk motorundan geçirilir. Tekil işlem limiti, günlük toplam hacim limiti ve kısa süreli işlem hızı kuralları anlık olarak denetlenir. Ardışık risk ihlali yapan bayi cüzdanları otomatik olarak dondurulur ve yalnızca risk yöneticisinin incelemesi sonrası yeniden açılabilir. Tüm risk eşikleri kod değişikliği veya yeniden derleme gerektirmeden yönetim ekranından güncellenebilir.
4. **Canlı Harita İzleme, Ön Kontrol ve Kriptografik Denetim:** Genel merkez yöneticileri etkileşimli Türkiye bayi haritası üzerinden tüm şubelerin coğrafi dağılımını, aktiflik durumlarını ve güncel bakiyelerini tek ekranda izleyebilir. Bayi kullanıcıları transferi kesinleştirmeden önce Transfer Ön Kontrol ekranıyla işlemin limit ve onay durumunu önceden görebilir. Denetçiler ise gün sonu sıfır fark mutabakat raporlarını alabilir ve her kaydın bir önceki kayda kriptografik özetle bağlandığı SHA-256 zincirini tek tıkla doğrulayabilir.

---

## Güvenlik ve Kimlik Doğrulama Mimarisi

- **İki Adımlı Kurumsal Doğrulama:** Oturum açma sürecinde önce şirket kodu ve şirket erişim anahtarı, ardından yetkili kullanıcı kimlik bilgileri doğrulanır.
- **Rol Bazlı Erişim Kontrolü:** Tüm API uç noktaları ve arayüz menüleri kurumsal rollere göre sunucu katmanında izole edilir.
- **Eşzamanlılık ve Kaba Kuvvet Koruması:** Atomik satır kilidi, tekil işlem anahtarı ile mükerrerlik engeli, IP bazlı hız sınırlaması ve ardışık hatalı girişlerde geçici hesap kilitleme uygulanır.

---

## Sistem Mimarisi ve Teknoloji Yığını

PayGuard, sorumlulukların net biçimde ayrıldığı üç katmanlı modüler bir mimari üzerine kuruludur:

| Katman | Teknoloji ve Platform |
| :--- | :--- |
| **Sunum Katmanı** | React 18, TypeScript, Vite, TailwindCSS — Vercel |
| **Uygulama ve İş Mantığı Katmanı** | Python 3.11, FastAPI, Pydantic, SQLAlchemy Async — Render |
| **Veri Katmanı** | PostgreSQL 16 — Supabase ve yerel ortam için Docker / SQLite |
| **Test ve Kalite Doğrulama** | pytest, pytest-cov, McCabe Döngüsel Karmaşıklık Analizi |

### Doğrulanan Kalite Metrikleri
- **Otomatik Test Paketi:** 20 / 20 PASSED
- **Backend Kod Kapsama Oranı:** %74 (1208 satır)
- **Çalışma Zamanı McCabe Karmaşıklığı:** 63 fonksiyonda ortalama 4,27
- **Frontend Üretim Derlemesi:** 0 hata, 2373 modül

---

## Yerel Kurulum ve Çalıştırma

### Hızlı Yerel Kurulum
```powershell
# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
npm run build
npm run dev
```

### Docker Compose ile Çalıştırma
Ortam değişkenlerini `.env.example` şablonuna göre yapılandırdıktan sonra tüm servisleri tek komutla başlatabilirsiniz:

```powershell
docker compose up --build
```

### Otomatik Testlerin Çalıştırılması
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v -W ignore
.\.venv\Scripts\pytest.exe --cov=app --cov-report=term -W ignore -q
```

---

## Depo Yapısı

```text
PayGuard/
├── backend/            # FastAPI uygulaması, modeller, servisler, yönlendiriciler ve pytest paketi
├── frontend/           # React, TypeScript ve Vite arayüz bileşenleri
├── scripts/            # Yerel başlatma yardımcı betikleri
├── .env.example        # Ortam değişkeni şablonu
└── docker-compose.yml  # Çoklu servis konteyner yapılandırması
```

---

## Geliştirme Ekibi

- **Emre İleri** — Backend Geliştirici, Risk ve Süreç Sorumlusu
- **Fatih Korkmaz** — Proje Yöneticisi, Backend Lideri ve DevOps Mühendisi
- **Furkan Mehmet Ünal** — Frontend Geliştirici
- **Ömer Faruk Karageriş** — Güvenlik, Denetim ve Frontend Geliştirici
- **Yusuf Aykut** — Backend Geliştirici, Ödeme ve Onay Akışları
- **Yusuf Dünya** — Kalite Planlama ve Frontend Geliştirici
