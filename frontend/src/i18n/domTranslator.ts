// Client-side zero-server-load UI phrase dictionary for authenticated panel pages, modals & popups.
// Branch names (Kadıköy Merkez Mağaza, etc.) and company names are intentionally NOT translated.

const EXACT_PHRASES: Record<string, string> = {
  // Roles & Common
  'Süper Yönetici': 'Super Admin',
  'Merkez Yönetici': 'HQ Admin',
  'Risk Yöneticisi': 'Risk Admin',
  'Baş Denetçi': 'Chief Auditor',
  'Bayi Müdürü': 'Dealer Manager',
  'Bayi Operatörü': 'Dealer Operator',
  'Tümü': 'All',
  'Aktif': 'Active',
  'Aktifler': 'Active',
  'Blokeli': 'Reserved',
  'Dondurulmuş': 'Frozen',
  'Dondurulanlar': 'Frozen',
  'Donduruldu': 'Frozen',
  'Kapalı': 'Off',
  'Açık': 'On',
  'İzinli': 'Allowed',
  'İptal': 'Cancel',
  'Kaydet': 'Save',
  'Yenile': 'Refresh',
  'Kapat': 'Close',
  'Detay': 'Details',
  'Dondur': 'Freeze',
  'Aktifleştir': 'Activate',
  'Onayla': 'Approve',
  'Reddet': 'Reject',
  'Genel Merkez': 'Headquarters',
  'Aktif Şube': 'Active Branch',
  'Başarılı': 'Completed',
  'Tamamlandı': 'Completed',
  'Onay Bekliyor': 'Pending Approval',
  'Onay bekliyor': 'Pending Approval',
  'Risk Engeli': 'Risk Blocked',
  'Risk nedeniyle durduruldu': 'Blocked by Risk Engine',
  'Reddedildi': 'Rejected',
  'Başarısız': 'Failed',
  'Yükleme': 'Top-Up',
  'Bakiye yükleme': 'Balance Top-Up',
  'Bayi transferi': 'Dealer Transfer',
  'Toplu Dağıtım': 'Batch Top-Up',
  'Toplu yükleme': 'Batch Top-Up',
  'İade': 'Reversal',
  'Düzeltme (Reversal)': 'Reversal',
  'Ters Kayıt': 'Reversal',
  'Dekont Al': 'Receipt',
  'Sanal POS / Merkez': 'Virtual POS / HQ',
  'Sanal POS / Merkez Yükleme': 'Virtual POS / HQ Top-Up',

  // Company Command Center
  'TOPLAM KULLANILABİLİR': 'TOTAL AVAILABLE',
  'Ağ Kullanılabilir Bakiye': 'Network Available Balance',
  'BLOKE BAKİYE': 'RESERVED BALANCE',
  'Onay Masasında': 'At Approval Desk',
  'AKTİF / DONDURULAN': 'ACTIVE / FROZEN',
  '50 kayıtlı şube içinde': 'Out of 50 registered branches',
  'COĞRAFİ KAPSAM': 'GEOGRAPHIC COVERAGE',
  'Türkiye genelinde dağılım': 'Distribution across Turkey',
  'Kullanılabilir': 'Available',
  'Bloke Tutar': 'Reserved Amount',
  'Şehir': 'City',
  'Koordinat': 'Coordinates',
  'Cüzdan ID': 'Wallet ID',
  'Bayi Detayını Aç': 'Open Dealer Details',
  'B2B Transfer Başlat': 'Start B2B Transfer',
  'Şehir Bazlı Bakiye Dağılımı': 'Balance Distribution by City',
  'En yüksek 6 şehir': 'Top 6 cities',

  // Dealer Detail & Whitelist
  'Bayiyi Dondur': 'Freeze Dealer',
  'Bayiyi Aktifleştir': 'Activate Dealer',
  'Kullanılabilir Bakiye': 'Available Balance',
  'Anında transfere uygun': 'Ready for instant transfer',
  'Bloke / Bekleyen': 'Reserved / Pending',
  'Maker-Checker onay havuzunda': 'In Maker–Checker approval pool',
  'Toplam Sermaye': 'Total Capital',
  'Kullanılabilir + Bloke toplamı': 'Available + Reserved total',
  'İzinli Alıcılar': 'Whitelisted Recipients',
  'Aktif onaylı transfer hedefi': 'Active approved transfer targets',
  'Bayi İşlem Hareketleri': 'Dealer Transactions',
  'İzinli Alıcı Hesapları': 'Whitelisted Recipient Accounts',
  'Bu şube yalnızca izin anahtarı açık onaylı hesaplara transfer yapabilir':
    'This branch can only transfer to approved accounts with an active whitelist toggle',
  'Hesap Ekle': 'Add Account',
  'Formu Kapat': 'Close Form',
  'Yeni İzinli Şube Hesabı Ekle': 'Add New Whitelisted Branch Account',
  'Hedef şube cüzdanı seçin...': 'Select target branch wallet...',
  'Hesap tanımı / Alias': 'Account alias / label',

  // Dealers Page
  'Kayıtlı bayiler': 'Registered Dealers',
  'Şirket çalışma alanında': 'In company workspace',
  'Toplam ağ bakiyesi': 'Total Network Balance',
  'Bloke bakiye': 'Reserved Balance',
  'Dondurulan bayi': 'Frozen Dealers',
  'Geçici Askıda': 'Temporarily Suspended',
  'Bayi listesi': 'Dealer List',
  '· Detay için satıra tıklayın': '· Click a row for details',
  'Yeni Bayi': 'New Dealer',
  'Bayi Kodu': 'Dealer Code',
  'Bayi Unvanı': 'Dealer Name',
  'Bölge': 'Region',
  'Durum': 'Status',
  'Cüzdan No': 'Wallet #',
  'Bakiye (TRY)': 'Balance (TRY)',
  'Bloke (TRY)': 'Reserved (TRY)',
  'Aksiyon': 'Action',

  // Transfer Page
  'KULLANILABİLİR BAKİYE': 'AVAILABLE BALANCE',
  'İŞLEM SONRASI TAHMİNİ': 'ESTIMATED POST-TX',
  'Transfer sonrası net kalan': 'Net remaining after transfer',
  'Gönderen': 'Sender',
  'Alıcı (Whitelist)': 'Recipient (Whitelist)',
  'Alıcı seçilmedi': 'No recipient selected',
  'Gönderen Bayi Cüzdanı *': 'Sender Dealer Wallet *',
  'İzinli Alıcı Cüzdan *': 'Whitelisted Recipient Wallet *',
  'İzinli hedef şube seçin...': 'Select whitelisted target branch...',
  'Transfer Tutarı (TRY) *': 'Transfer Amount (TRY) *',
  'Transfer Amacı': 'Transfer Purpose',
  'Stok / Mal Aktarımı': 'Inventory / Goods Settlement',
  'Bölge Bütçe Desteği': 'Regional Budget Support',
  'Dağıtım Havuzu Ödemesi': 'Distribution Pool Payment',
  'Merkez Mahsuplaşma': 'HQ Reconciliation',
  'Ek Açıklama (İsteğe Bağlı)': 'Additional Note (Optional)',
  'Transferi Başlat': 'Initiate Transfer',
  'Canlı İşlem Ön Kontrolü': 'Live Pre-Transfer Check',
  'Göndermeden önce risk ve limit denetimi': 'Risk and limit verification before sending',
  'Bakiye Yeterliliği': 'Balance Sufficiency',
  'Tutar bekleniyor': 'Awaiting amount',
  'Onay Rotası': 'Approval Route',
  'İzinli Alıcı (Whitelist)': 'Whitelisted Recipient',
  'Alıcı seçin': 'Select recipient',
  'Güvenlik & Defter Akışı': 'Security & Ledger Flow',
  'Otomatik mükerrer işlem koruması ile çifte çekim engellenir.':
    'Automatic idempotency protection prevents duplicate debits.',
  'Cüzdanlar eşzamanlı işlem kilidiyle korunarak eksi bakiye ve çakışma önlenir.':
    'Wallets are protected by row-level locks to prevent overdrafts and race conditions.',
  'Hareket silinemez muhasebe defterine ve SHA-256 denetim zincirine işlenir.':
    'Every movement is sealed into the append-only ledger and SHA-256 audit chain.',

  // Approvals Page
  'Bekleyen İşlem Sayısı': 'Pending Approvals',
  'Merkez finans yetkilisi kararı bekliyor': 'Awaiting HQ finance decision',
  'Toplam Bloke Tutar': 'Total Reserved Amount',
  'Onay sonuçlanana kadar ayrılmış sermaye': 'Capital held until approval decision',
  'Yetki Kapsamı': 'Authorization Scope',
  'Onay Yetkisi Aktif': 'Approval Authority Active',
  'İşlemi başlatan kendi talebini onaylayamaz': 'Initiator cannot approve their own request',
  'Onay Bekleyenler': 'Pending Approval',
  'Sonuçlanan Kararlar': 'Resolved Decisions',
  'Eşik: ₺50.000 üzeri': 'Threshold: Above ₺50,000',
  'Transfer ID': 'Transfer ID',
  'Gönderici Bayi': 'Sender Dealer',
  'Alıcı Bayi': 'Receiver Dealer',
  'Tutar': 'Amount',
  'Kural / Eşik': 'Rule / Threshold',
  'Talep Tarihi': 'Request Date',
  'Karar & Aksiyon': 'Decision & Action',
  '> ₺50.000 Eşik Aşımı': '> ₺50,000 Threshold Exceeded',

  // Top-Up Page
  'Tekil Sanal POS': 'Single Virtual POS',
  'Toplu Dağıtım (Batch)': 'Batch Distribution',
  'Ödeme ve Hedef Şube Bilgileri': 'Payment & Target Branch Details',
  'İşlemler PCI-DSS ve 3D Secure 2.0 güvenlik standartlarında yürütülür.':
    'Transactions follow PCI-DSS and 3D Secure 2.0 security standards.',
  'Hedef Şube Cüzdanı *': 'Target Branch Wallet *',
  'Bakiye yüklenecek şubeyi seçin...': 'Select branch wallet to fund...',
  'Yüklenecek Tutar *': 'Top-Up Amount *',
  'Kurumsal Kart Bilgileri': 'Corporate Card Details',
  'Kart Üzerindeki İsim': 'Cardholder Name',
  'Kart Numarası': 'Card Number',
  'Son Kullanma Tarihi': 'Expiry Date',
  'CVV Güvenlik Kodu': 'CVV Security Code',
  'Yükleme Sonrası Özet': 'Post-Top-Up Summary',
  'Hedef Şube': 'Target Branch',
  'Mevcut Bakiye': 'Current Balance',
  'Yüklenecek Tutar': 'Top-Up Amount',
  'Yeni Şube Bakiyesi': 'Projected Balance',
  'Sanal POS Güvenlik Standartları': 'Virtual POS Security Standards',
  'Tekil işlem anahtarıyla çift basımda mükerrer çekim tamamen engellenir.':
    'Idempotency keys completely block duplicate charges on double-click.',
  '3D Secure onayı veritabanı kilidi dışında çalışarak yüksek hız korunur.':
    '3D Secure verification runs outside DB locks to preserve high throughput.',
  'Yüklenen her kuruş çift kayıtlı deftere işlenir ve gün sonu mutabakatına girer.':
    'Every cent loaded is recorded in the double-entry ledger for end-of-day reconciliation.',

  // Risk Rules Page
  'Tutar ve Onay Limitleri': 'Amount & Approval Limits',
  'İşlem Başına Üst Limit': 'Single Transaction Cap',
  'Tek transfer için izin verilen en yüksek tutar': 'Maximum allowed amount per transfer',
  'Günlük Toplam Limit': 'Daily Cumulative Limit',
  'Bir bayinin bir günde gönderebileceği kümülatif tutar': 'Maximum total a dealer can send per day',
  'Çift Onay (Maker–Checker) Eşiği': 'Dual Approval (Maker–Checker) Threshold',
  'Üzerindeki transferler ikinci yetkili onayına düşer': 'Transfers above this require a second approver',
  'Hız ve Otomatik Koruma (Fraud Motoru)': 'Velocity & Auto-Protection (Fraud Engine)',
  'İşlem Sayım Aralığı (Velocity Penceresi)': 'Velocity Time Window',
  'Ardışık işlem sıklığının izlendiği zaman dilimi': 'Window used to monitor rapid consecutive transfers',
  'Süre İçindeki İşlem Sınırı': 'Max Transactions in Window',
  'Belirlenen sürede izin verilen en yüksek transfer adedi': 'Maximum transfers allowed within the window',
  'Otomatik Dondurma (Auto-Freeze) Eşiği': 'Auto-Freeze Threshold',
  'Bu sayıda ardışık ihlalde bayi cüzdanı otomatik dondurulur': 'Wallet freezes automatically after this many consecutive violations',
  'Değişiklikleri Kaydet': 'Save Changes',

  // Reports Page
  'İşlem Türüne Göre Hacim (TRY)': 'Volume by Transaction Type (TRY)',
  'Son işlemlerin kanallara göre toplam parasal hacmi': 'Total monetary volume of recent transactions by channel',
  'İşlem Durum Dağılımı': 'Transaction Status Distribution',
  'Başarılı, onayda ve risk motoru reddi oranları': 'Completed, pending, and risk-rejected breakdown',
  'Mutabakat': 'Reconciliation',
  'CSV İndir': 'Export CSV',
  'SHA-256 Doğrula': 'Verify SHA-256',
  'Mutabakatı Çalıştır': 'Run Reconciliation',
  'İşlem Kayıtları': 'Transaction Records',
  'Topup, B2B Transfer, Reversal ve Batch hareketleri': 'Top-Up, B2B Transfer, Reversal, and Batch entries',
  'Tüm durumlar': 'All statuses',
  'İşlem ID': 'Tx ID',
  'İşlem Türü': 'Tx Type',
  'Tarih': 'Date',

  // Account Security Page
  'Yetki Rolü': 'Role',
  'Kurum Kodu': 'Company Code',
  'İki Adımlı Doğrulama': 'Two-Factor Authentication',
  'Parola ve Gizlilik': 'Password & Privacy',
  'Güvenli parola yenileme': 'Secure password update',
  '6 haneli tek kullanımlık OTP': '6-digit one-time OTP',
  'Parola Güncelleme & Gizlilik': 'Password Update & Privacy',
  'Önce tek kullanımlık doğrulama anahtarı üretin, ardından yeni parolanızı güvenle kaydedin.':
    'Generate a one-time verification key first, then securely save your new password.',
  'Güvenlik Anahtarı Üret': 'Generate Security Key',
  'Tek Kullanımlık Güvenlik Anahtarı *': 'One-Time Security Key *',
  'Yeni Parola *': 'New Password *',
  'Yeni Parola Tekrarı *': 'Confirm New Password *',
  'Parolayı Güvenle Güncelle': 'Update Password Securely',
  'Oturum sahibi olarak hesabınız için ek giriş doğrulamasını buradan açabilir veya kapatabilirsiniz.':
    'As the account owner, you can enable or disable extra sign-in verification here.',
  'Nasıl Çalışır?': 'How It Works?',
  'Kapalıyken:': 'When off:',
  'Açıldığında:': 'When on:',
  'E-posta ve parolanızla doğrudan çalışma alanına giriş yaparsınız.':
    'Sign in directly to the workspace with your email and password.',
  'Hesaba yeni giriş yapılırken parolanın ardından tek kullanımlık doğrulama kodu istenir.':
    'A one-time verification code is requested after your password on sign-in.',
  '• Kapalıyken: E-posta ve parolanızla doğrudan çalışma alanına giriş yaparsınız.':
    '• When off: Sign in directly to the workspace with your email and password.',
  '• Açıldığında: Hesaba yeni giriş yapılırken parolanın ardından tek kullanımlık doğrulama kodu istenir.':
    '• When on: A one-time verification code is requested after your password on sign-in.',
  '• Bu ayarı yalnızca oturum sahibi kendi güvenlik panelinden değiştirebilir.':
    '• Only the account owner can change this setting from their security panel.',

  // Profile Menu & Notifications Popup
  'MEGA çalışma alanı': 'MEGA workspace',
  'Görünüm ve arka plan': 'Appearance & background',
  'Krem zemin, desen ve yoğunluk ayarları': 'Canvas theme, pattern & opacity settings',
  'Parola ve güvenlik': 'Password & security',
  'Sistem içinden parola ve oturum yönetimi': 'In-app password & session management',
  'İki adımlı doğrulama': 'Two-factor authentication',
  '6 haneli tek kullanımlık OTP doğrulaması': '6-digit one-time OTP verification',
  'Güvenli çıkış': 'Sign out securely',
  'Bu cihazdaki oturumu kapatın': 'End session on this device',
  'Bildirimler': 'Notifications',
  'Bildirim Merkezi': 'Notification Center',
  'Onay bekleyen işlemler ve risk uyarıları': 'Pending approvals and risk alerts',
  'Tümünü oku': 'Mark all read',
  'Tümünü okundu say': 'Mark all as read',
  'Onaylar': 'Approvals',
  'Risk / Red': 'Risk / Rejected',
  'Okunmamış bildirim yok.': 'No unread notifications.',
  'Hızlı Geçiş': 'Quick Jump',
  'Kayıtlar aranıyor…': 'Searching records…',
  'Eşleşen bayi veya işlem bulunamadı.': 'No matching dealer or transaction found.',

  // Receipt Modal (Reports)
  'Resmi Dijital Transfer Dekontu': 'Official Digital Transfer Receipt',
  'Dekont No:': 'Receipt No:',
  'Transfer ID:': 'Transfer ID:',
  'Transfer Tutarı:': 'Transfer Amount:',
  'Durum:': 'Status:',
  'Tarih (UTC):': 'Date (UTC):',
  'Kriptografik İmzalı Bütünlük Özeti:': 'Cryptographic Signed Integrity Summary:',
  'Yazdır / PDF': 'Print / PDF',
  'Yazdır / PDF İndir': 'Print / Export PDF',
  'PDF İndir': 'Download PDF',

  // Transaction & Audit Reason Messages
  '50.000 TL üzeri işlem - Maker-checker onayı bekleniyor':
    'Transaction above 50,000 TRY - Awaiting Maker-Checker approval',
  'Tek işlem tavanı aşıldı (100.000 TL limiti)':
    'Single transaction cap exceeded (100,000 TRY limit)',
  'Onay masası ret gerekçesi: Fatura numarası mutabık değil':
    'Approval desk rejection: Invoice number mismatch',
  'Yetersiz bakiye (Insufficient funds)': 'Insufficient funds',
  'Hatalı bakiye transferi düzeltme kaydı (Reversal)':
    'Erroneous balance transfer correction entry (Reversal)',

  // Batch Top-Up Tab
  'Yalnızca aktif durumdaki bayilere dağıtım yapılabilir; dondurulmuş bayiler güvenlik gereği hariç tutulur.':
    'Only active dealers can receive funds; frozen dealers are excluded for security.',
  'İlk 5 Bayi': 'First 5 Dealers',
  'Tümünü Seç': 'Select All',
  'Seçimi Temizle': 'Clear Selection',
  'Dağıtım Özeti': 'Distribution Summary',
  'Her seçili bayiye eşit tutar aktarılır': 'Equal amount is distributed to each selected dealer',
  'Bayi Başına Tutar (TRY)': 'Amount per Dealer (TRY)',
  'Seçili Bayi': 'Selected Dealers',
  'Toplam Dağıtım': 'Total Distribution',

  // Common Input Placeholders
  'Örn: 25000': 'e.g. 25000',
  'Örn: Fatura #2026-041 ödemesi': 'e.g. Invoice #2026-041 settlement',
  'Örn: Ana Tedarikçi Hesabı': 'e.g. Main Supplier Account',
  'Örn: Kadıköy Şube': 'e.g. Kadikoy Branch',
  'Örn: İstanbul / Kadıköy': 'e.g. Istanbul / Kadikoy',
  'Örn: BAYI-051': 'e.g. BAYI-051',
  'Güvenlik anahtarını yapıştırın': 'Paste security key',
  'En az 8 karakter': 'At least 8 characters',
  'Yeni parolanızı tekrar girin': 'Re-enter your new password',
  'Parolayı tekrar girin': 'Re-enter your password',
  "Yukarıdaki 'Güvenlik Anahtarı Üret' butonuna tıklayın...":
    "Click 'Generate Security Key' above...",
  'Fatura / sevk no...': 'Invoice / dispatch ref...',
  'Bayi kodu, unvan veya bölge...': 'Dealer code, name, or region...',
  'Örn: Ataşehir Finans Merkez': 'e.g. Atasehir Finance Center',
  'Örn: İstanbul / Ataşehir': 'e.g. Istanbul / Atasehir',
  'AA/YY': 'MM/YY',
  'Yüklenecek tutar (TRY)': 'Top-up amount (TRY)',
  'Ret gerekçesini yazın (boş bırakılırsa standart not kaydedilir)':
    'Enter rejection reason (leave blank for standard note)',
  'Ret gerekçesini yazın...': 'Enter rejection reason...',
  'Bayi adı, kodu veya işlem no ara…': 'Search dealer name, code, or tx ID…',
  'Şehir veya şube ara...': 'Search city or branch...',
}

function translateDynamic(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  if (EXACT_PHRASES[trimmed]) {
    return text.replace(trimmed, EXACT_PHRASES[trimmed])
  }
  // Common dynamic patterns
  if (/^Tümü \((\d+)\)$/.test(trimmed)) return trimmed.replace('Tümü', 'All')
  if (/^(\d+) Şehir$/.test(trimmed)) return trimmed.replace('Şehir', 'Cities')
  if (/^(\d+) Bağlı Şube$/.test(trimmed)) return trimmed.replace('Bağlı Şube', 'Connected Branches')
  if (/^(\d+) bayi$/.test(trimmed)) return trimmed.replace('bayi', 'dealers')
  if (/^(\d+) dakika$/.test(trimmed)) return trimmed.replace('dakika', 'minutes')
  if (/^Maks\. (\d+) işlem$/.test(trimmed)) return trimmed.replace('Maks.', 'Max').replace('işlem', 'tx')
  if (/^(\d+) ardışık ihlal$/.test(trimmed)) return trimmed.replace('ardışık ihlal', 'consecutive violations')
  if (/^İşlemler \((\d+)\)$/.test(trimmed)) return trimmed.replace('İşlemler', 'Transactions')
  if (/^Denetim Kayıtları \((\d+)\)$/.test(trimmed)) return trimmed.replace('Denetim Kayıtları', 'Audit Logs')
  if (/^Dondurulmuş şube:\s*(.+)$/.test(trimmed)) {
    return trimmed.replace(/^Dondurulmuş şube:\s*/, 'Frozen branch: ')
  }
  if (/^(.+) · İnceleme \/ aktivasyon bekleniyor$/.test(trimmed)) {
    return trimmed.replace('İnceleme / aktivasyon bekleniyor', 'Review / activation pending')
  }
  if (/^Onay bekleyen transfer #(\d+)$/.test(trimmed)) {
    return trimmed.replace('Onay bekleyen transfer', 'Pending approval transfer')
  }
  if (/^Aktif Bayi Seçimi \((\d+\/\d+)\)$/.test(trimmed)) {
    return trimmed.replace('Aktif Bayi Seçimi', 'Active Dealer Selection')
  }
  if (/^(\d+) şube$/.test(trimmed)) return trimmed.replace('şube', 'branches')
  if (/^(\d+) Bayiye Bakiye Dağıt$/.test(trimmed)) {
    return trimmed.replace(/^(\d+) Bayiye Bakiye Dağıt$/, 'Distribute Funds to $1 Dealers')
  }
  if (/^3D Secure İle (₺[\d.,]+) Yükle$/.test(trimmed)) {
    return trimmed.replace(/^3D Secure İle (₺[\d.,]+) Yükle$/, 'Top Up $1 with 3D Secure')
  }
  return null
}

const originalTextMap = new WeakMap<Text, string>()
const originalPlaceholderMap = new WeakMap<HTMLElement, string>()

export function applyDomTranslation(lang: 'tr' | 'en') {
  const root = document.getElementById('root')
  if (!root) return

  // Text nodes
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let node: Node | null
  while ((node = walker.nextNode())) {
    const textNode = node as Text
    const parent = textNode.parentElement
    if (!parent || ['SCRIPT', 'STYLE', 'CODE'].includes(parent.tagName)) continue

    if (lang === 'en') {
      const orig = originalTextMap.get(textNode) ?? textNode.nodeValue ?? ''
      const translated = translateDynamic(orig)
      if (translated && translated !== textNode.nodeValue) {
        if (!originalTextMap.has(textNode)) originalTextMap.set(textNode, orig)
        textNode.nodeValue = translated
      }
    } else if (originalTextMap.has(textNode)) {
      textNode.nodeValue = originalTextMap.get(textNode) ?? textNode.nodeValue
    }
  }

  // Input placeholders
  const inputs = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]')
  inputs.forEach((el) => {
    if (lang === 'en') {
      const orig = originalPlaceholderMap.get(el) ?? el.placeholder
      const translated = translateDynamic(orig)
      if (translated && translated !== el.placeholder) {
        if (!originalPlaceholderMap.has(el)) originalPlaceholderMap.set(el, orig)
        el.placeholder = translated
      }
    } else if (originalPlaceholderMap.has(el)) {
      el.placeholder = originalPlaceholderMap.get(el) ?? el.placeholder
    }
  })
}
