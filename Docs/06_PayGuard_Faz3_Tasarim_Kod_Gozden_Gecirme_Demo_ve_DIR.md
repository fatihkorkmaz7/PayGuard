# PayGuard — Faz 3: Kalite Odaklı Tasarım, İlk Sürüm Demosu, Kod Gözden Geçirme ve DIR v2 Beyanı

**Ders:** Yazılım Kalite ve Güvence Standartları  
**Ders Sorumlusu:** Dr. Öğr. Üyesi Selami Bağrıyanık  
**Teslim / Değerlendirme Tarihi:** 26 Kasım Perşembe  
**Doküman Kapsamı:** Faz 2 İyileştirmeleri, Mimari & Teknik Kararlar, Kod Gözden Geçirme (Peer Review), Taslak Demo Kurgusu, Karşılaşılan Zorluklar ve Tasarım/Kodlama DIR Beyanı  

---

## 1. Faz 3 Değerlendirmesine Genel Bakış (Hocanın Beklentisi)

> **Hocanın Mesajı:** *"Bu sefer her ekibin projesinin çalışan ilk sürümünü gösteren kısa bir taslak demo yapmasını bekliyorum. Demonun tamamlanmış bir ürün olması gerekmiyor; asıl görmek istediğim, **kalite odaklı tasarım kararlarınızın koda nasıl yansıdığı.**"*

Bu doküman, 26 Kasım Perşembe günkü derste yapılacak sözlü aktarım ve canlı taslak demo için gerekli tüm teknik ve stratejik hazırlığı içermektedir.

---

## 2. Faz 2 Çıktılarından Yapılan İyileştirmeler (Neleri Geliştirdik?)

Faz 2'de tanımlanan stratejik kalite kapıları ve test planı sonrasında Faz 3'e geçerken yapılan somut iyileştirmeler:

1. **Ölçülemeyen Gereksinimlerin Sayısallaştırılması:**
   * *Faz 2 Öncesi:* "Sistem eşzamanlı işlemlerde tutarlı olmalıdır."
   * *Faz 3 İyileştirmesi:* "Aynı cüzdana gelen 100 eşzamanlı bakiye düşüm isteğinde, pessimistic locking (`SELECT FOR UPDATE`) uygulanarak kayıp güncelleme (lost update) oranı %0 olmalı ve hesap bakiyesi asla negatif değere düşmemelidir."
2. **Statik Analiz Kurallarının Kodlama Öncesine Çekilmesi (Shift-Left):**
   * Pre-commit hook'ları kurularak `Ruff` (linter/formatter) ve `Bandit` (güvenlik zafiyet taraması) araçları doğrudan geliştirici ortamına entegre edildi. Test koşulmadan önce kodun biçimsel ve temel güvenlik analizi otomatikleşti.
3. **Risk Önleme Kararlarının Mimariye Bağlanması:**
   * Faz 2'deki STRIDE tehdit modelinde saptanan *Repudiation (İnkar)* ve *Tampering (Tahrifat)* risklerine karşılık, veritabanı seviyesinde `UPDATE` ve `DELETE` yetkisi olmayan yalnızca eklenebilir (`append-only`) bir denetim tablosu (`audit_logs`) tasarlandı.

---

## 3. Mimari ve Tasarım Seçenekleri ve Teknik Kararlar

Sistemimizde yazılım kalitesini garanti altına almak için aşağıdaki mimari desenler ve tasarım kalıpları kurgulanmıştır:

```
                            [ İSTEMCİLER / API ÇAĞRILARI ]
                                          │
                 ┌────────────────────────▼────────────────────────┐
                 │                FASTAPI GATEWAY                  │
                 │  - JWT Auth & Tenant Context Extraction         │
                 │  - Idempotency Middleware (X-Idempotency-Key)   │
                 └────────────────────────┬────────────────────────┘
                                          │
                 ┌────────────────────────▼────────────────────────┐
                 │           CORE APPLICATION / SERVICE            │
                 │  - WalletService (Atomik Bakiye Yönetimi)       │
                 │  - TransferService (Sıralı Kilitleme)           │
                 │  - MakerCheckerService (Çift Kontrollü Onay)    │
                 └──────┬───────────────────┬──────────────────────┘
                        │                   │
    ┌───────────────────▼─────────┐   ┌─────▼─────────────────────────┐
    │  STRATEGY DESIGN PATTERN    │   │  REPOSITORY PATTERN (DAL)     │
    │  Fraud / Risk Rule Engine   │   │  - Row-Level Isolation        │
    │  - VelocityRule (10dk/5tx)  │   │  - Pessimistic Locking        │
    │  - BlacklistRule (IBAN/IP)  │   │  - Raw SQL Injection Koruması │
    └─────────────────────────────┘   └───────────────┬───────────────┘
                                                      │
                                      ┌───────────────▼───────────────┐
                                      │    POSTGRESQL 16 (ACID DB)    │
                                      │  - Wallets (SELECT FOR UPDATE)│
                                      │  - Append-Only Audit Logs     │
                                      └───────────────────────────────┘
```

### 3.1. Hangi Yapı Nerede ve Neden Kullanıldı?

| Tasarım Kalıbı / Yapı | Sistemde Nerede Kullanıldı? | Seçilme Nedeni ve Kaliteye Katkısı |
| :--- | :--- | :--- |
| **Hexagonal / Clean Layering** | Proje klasör yapısı (`api`, `services`, `repositories`, `models`). | Domain mantığının veritabanı ve framework bağımlılıklarından ayrılması; test edilebilirliğin (Testability) artırılması. |
| **Pessimistic Locking (`SELECT FOR UPDATE`)** | `WalletRepository.get_wallet_for_update()` | Finansal işlemlerde yarış koşullarını (Race Conditions) ve eksi bakiye oluşmasını donanımsal düzeyde engellemek. |
| **Deterministic Resource Ordering** | `TransferService.transfer_funds()` | İki cüzdan arasındaki transferde cüzdan ID'lerini `min(id1, id2)` şeklinde sıralayarak **Deadlock** oluşumunu matematiksel olarak önlemek. |
| **Strategy Pattern** | `FraudEngine` (`VelocityRule`, `BlacklistRule`, `AmountLimitRule`) | Yeni dolandırıcılık kurallarının mevcut kodu bozmadan kolayca eklenebilmesi (Open/Closed Principle & Maintainability). |
| **Middleware Tabanlı Idempotency** | FastAPI Request Pipeline (`IdempotencyMiddleware`) | Ağ kesintilerinde aynı transferin ikinci kez çekilmesini önlemek (Reliability & Robustness). |
| **Append-Only Denetim İzi** | `AuditService` & `audit_logs` tablosu | Regülasyon uyumu, inkar edilemezlik ve veri bütünlüğü. |

---

## 4. Kod Gözden Geçirme (Peer Review & Code Inspection) ve İyileştirmeler

Ekip içi yapılan kod gözden geçirme seanslarında (Fatih Korkmaz ve ekip üyeleri arasında) tespit edilen kritik bulgular ve yapılan refactoring örnekleri:

### 4.1. Kritik İnceleme 1: Karşılıklı Transferlerde Deadlock (Ölümcül Kilitlenme) Düzeltmesi

* **Tespit Edilen Hata:** A kullanıcısı B'ye transfer yaparken A'yı sonra B'yi kilitliyor; aynı anda B kullanıcısı A'ya transfer yaparken önce B'yi sonra A'yı kilitliyordu. Eşzamanlı isteklerde PostgreSQL `DeadlockDetected` hatası verip işlemleri düşürüyordu.
* **Gözden Geçirme Sonrası İyileştirme:** Kaynak kilitleme sırası her zaman küçük cüzdan ID'sinden büyük cüzdan ID'sine göre sıralandı (`ORDER BY wallet_id ASC`).

```python
# ==========================================
# GÖZDEN GEÇİRME ÖNCESİ (HATALI / DEADLOCK RİSKLİ)
# ==========================================
def transfer_funds_risky(db: Session, sender_id: int, receiver_id: int, amount: Decimal):
    sender = db.query(Wallet).filter(Wallet.id == sender_id).with_for_update().first()
    receiver = db.query(Wallet).filter(Wallet.id == receiver_id).with_for_update().first()
    # Eşzamanlı ters transferde kilitlenme (Deadlock) kaçınılmaz!

# ==========================================
# GÖZDEN GEÇİRME SONRASI (İYİLEŞTİRİLMİŞ / GÜVENLİ)
# ==========================================
def transfer_funds_safe(db: Session, sender_id: int, receiver_id: int, amount: Decimal):
    # Deadlock Önleme: Her zaman ID sırasına göre kilitle
    first_id, second_id = sorted([sender_id, receiver_id])
    
    first_wallet = db.query(Wallet).filter(Wallet.id == first_id).with_for_update().first()
    second_wallet = db.query(Wallet).filter(Wallet.id == second_id).with_for_update().first()
    
    sender = first_wallet if first_wallet.id == sender_id else second_wallet
    receiver = second_wallet if first_wallet.id == sender_id else first_wallet
    
    if sender.balance < amount:
        raise InsufficientBalanceException("Yetersiz bakiye.")
        
    sender.balance -= amount
    receiver.balance += amount
    db.commit()
```

### 4.2. Kritik İnceleme 2: `X-Idempotency-Key` ile Çift Çekim Engelleme

* **Tespit Edilen Hata:** Mobil veya web istemcisi zaman aşımı aldığında aynı isteği tekrar gönderiyordu ve cüzdandan iki defa para düşüyordu.
* **İyileştirme:** Başlıkta gelen `X-Idempotency-Key` veritabanında benzersiz (unique) bir işlem kaydıyla ilişkilendirildi. Aynı anahtarla gelen ikinci istek işleme sokulmadan önbellekteki ilk başarılı yanıt döndürüldü.

---

## 5. Taslak Demo Kurgusu (26 Kasım Dersi İçin Adım Adım Akış)

Sınıfta hoca ve arkadaşlara gösterilecek **3-5 dakikalık taslak demo senaryosu**:

```
[ ADIM 1: FASTAPI SWAGGER / POSTMAN AÇILIR ]
  └── Amaç: Canlı çalışan uç noktaların ve şemanın gösterilmesi.

[ ADIM 2: EŞZAMANLI BAKIYE TESTİ (RACE CONDITION DEMOSU) ]
  └── İki ayrı terminal/istek üzerinden aynı anda 1.000 TL bakiyeli cüzdandan
      iki adet 700 TL'lik transfer tetiklenir.
  └── Sonuç: İlki başarılı olur, ikincisi "Yetersiz Bakiye (400)" hatası alır.
      Bakiye asla eksiye düşmez (-400 TL olmaz). Pessimistic Lock kanıtlanır.

[ ADIM 3: IDEMPOTENCY DEMOSU (AĞ KOPMASI SİMÜLASYONU) ]
  └── Aynı `X-Idempotency-Key: tx_abc_123` ile aynı bakiye yükleme isteği 2 kez atılır.
  └── Sonuç: Veritabanında tek bir işlem kaydı oluşur, bakiye sadece bir kez artar.

[ ADIM 4: MAKER-CHECKER ONAY MEKANİZMASI ]
  └── 100.000 TL'lik transfer girilir -> Durum: `PENDING_APPROVAL` olur.
  └── Checker rolündeki kullanıcı onay verir -> Durum: `COMPLETED` olur ve bakiye aktarılır.
```

---

## 6. Karşılaşılan Sorunlar ve Zorlanılan Konular (Hocaya Aktarılacak Samimi Mühendislik Zorlukları)

1. **Eşzamanlılık ve Kilitleme Performansı (Lock Contention):**
   * *Zorluk:* `SELECT FOR UPDATE` yarış koşullarını çözse de yoğun trafikte istekleri sıraya soktuğu için yanıt sürelerini milisaniye bazında artırabiliyor.
   * *Çözüm Yaklaşımı:* Kilitleme süresini mümkün olduğunca kısa tutmak için üçüncü taraf HTTP çağrıları (Mock POS) veritabanı kilit bloğunun dışına çıkarıldı.
2. **Velocity Kuralının Veritabanına Getirdiği Yük:**
   * *Zorluk:* "Son 10 dakikada 5 işlem" kuralı her transferde `transactions` tablosuna `COUNT(*)` sorgusu atıyordu.
   * *Çözüm Yaklaşımı:* `(tenant_id, dealer_id, created_at)` üzerinde bileşik indeks (composite index) oluşturularak sorgu süresi 140ms'den 3ms'ye düşürüldü.
3. **Yapay Zekanın (AI) Yanıltıcı Kod Önerileri:**
   * *Zorluk:* Kodlama asistanı ilk etapta concurrency yönetimini bilinen en basit yöntem olan uygulama içi Python `threading.Lock` ile çözmeyi önerdi. Ancak mikroservis veya çoklu worker (Gunicorn) ortamında bu çözümün geçersiz kalacağı ekip tarafından fark edildi ve PostgreSQL seviyesinde kilitlemeye dönüştürüldü.

---

## 7. Güncellenmiş DIR (Discover - Interact - Review) YZ Beyan Formu (Faz 3 Taslak)

Bu beyan formu, **Dr. Öğr. Üyesi Selami Bağrıyanık'ın DIR v2 Çerçevesi** doğrultusunda, tasarım ve kodlama aşamasında yapay zekanın sorumlu kullanımını belgelemektedir.

| Aşama | Kod / İfade | Açıklama ve Kanıt |
| :--- | :--- | :--- |
| **D (Discover)** | **D5 (Systematic)** | Çift cüzdan kilitlemesinde deadlock riskleri, FastAPI idempotency middleware tasarımı ve PostgreSQL pessimistic locking stratejileri hakkında derinlemesine mimari araştırmalar yapıldı; alternatif algoritmalar kıyaslandı. |
| **I (Interact)** | **I4 (Co-creative)** | YZ'ye sistem mimarisi, clean architecture klasör yapısı ve strategy pattern arayüz şablonları ürettirildi; üretilen kodlar ekip tarafından adım adım interaktif olarak yönlendirildi. |
| **R (Review)** | **R5 (Peer-level verification)** | YZ tarafından önerilen tüm veritabanı kilit kodları, test senaryoları ve API şemaları satır satır kod gözden geçirmeye tabi tutuldu. YZ'nin önerdiği zayıf `threading.Lock` reddedilerek PostgreSQL `SELECT FOR UPDATE` implementasyonu yapıldı. Tüm kodlar PyTest ile doğrulandı. ($R \ge 4$ şartı sağlandı). |

### Puanlama ve Seviye Hesabı:
$$\mathbf{D5 \cdot I4 \cdot R5} \implies \mathbf{DIR\ Puanı:\ 80} \quad (\mathbf{Band\ 4:\ Yüksek\ Düzeyde\ Doğrulanmış\ ve\ Sorumlu\ İşbirliği})$$

**Sorumluluk Beyanı:**  
*"PayGuard projesinin mimari tasarımı ve kodlama sürecinde üretilen veya esinlenilen tüm yapay zeka çıktılarının doğruluğu, güvenliği ve kalite standartlarına uygunluğu ekip üyelerimiz tarafından satır satır incelenmiş, test edilmiş ve sorumluluğu tamamen ekibimize aittir."*  
**İmza:** PayGuard Çekirdek Ekibi (Fatih Korkmaz ve Ekip Üyeleri)
