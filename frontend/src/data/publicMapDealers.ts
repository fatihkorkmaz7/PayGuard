export type PublicMapDealer = {
  id: number
  name: string
  city: string | null
  latitude: number
  longitude: number
  is_headquarters: boolean
  status: 'ACTIVE' | 'FROZEN'
}

export const PUBLIC_MAP_DEALERS: PublicMapDealer[] = [
  {
    "id": 1,
    "name": "Kadıköy Merkez Mağaza",
    "city": "İstanbul",
    "latitude": 41.0082,
    "longitude": 28.9784,
    "is_headquarters": true,
    "status": "ACTIVE"
  },
  {
    "id": 2,
    "name": "Beşiktaş Çarşı Şubesi",
    "city": "İstanbul",
    "latitude": 41.0563,
    "longitude": 28.9346,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 3,
    "name": "Şişli Bomonti Dağıtım",
    "city": "İstanbul",
    "latitude": 40.943,
    "longitude": 29.0316,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 4,
    "name": "Bakırköy İncirli Mağaza",
    "city": "İstanbul",
    "latitude": 41.0236,
    "longitude": 28.9582,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 5,
    "name": "Üsküdar Altunizade Şube",
    "city": "İstanbul",
    "latitude": 40.9756,
    "longitude": 28.9427,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 6,
    "name": "Çankaya Tunalı Merkez",
    "city": "Ankara",
    "latitude": 39.9815,
    "longitude": 32.907,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 7,
    "name": "Kızılay Atatürk Bulvarı",
    "city": "Ankara",
    "latitude": 39.893,
    "longitude": 32.7943,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 8,
    "name": "Yenimahalle Batıkent Şube",
    "city": "Ankara",
    "latitude": 39.9488,
    "longitude": 32.8379,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 9,
    "name": "Karşıyaka Çarşı Merkez",
    "city": "İzmir",
    "latitude": 38.3911,
    "longitude": 27.1811,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 10,
    "name": "Alsancak Kordon Mağaza",
    "city": "İzmir",
    "latitude": 38.4524,
    "longitude": 27.0859,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 11,
    "name": "Bornova Küçükpark Şube",
    "city": "İzmir",
    "latitude": 38.3834,
    "longitude": 27.0729,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 12,
    "name": "Nilüfer Odunluk Gross",
    "city": "Bursa",
    "latitude": 40.2072,
    "longitude": 29.0871,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 13,
    "name": "Osmangazi Heykel Şube",
    "city": "Bursa",
    "latitude": 40.1504,
    "longitude": 29.0158,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 14,
    "name": "Konyaaltı Akdeniz Mağaza",
    "city": "Antalya",
    "latitude": 36.9255,
    "longitude": 30.6529,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 15,
    "name": "Muratpaşa Lara Şube",
    "city": "Antalya",
    "latitude": 36.8469,
    "longitude": 30.7954,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 16,
    "name": "Seyhan Barajyolu Merkez",
    "city": "Adana",
    "latitude": 37.0187,
    "longitude": 35.2937,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 17,
    "name": "Çukurova Turgut Özal Şube",
    "city": "Adana",
    "latitude": 36.962,
    "longitude": 35.2736,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 18,
    "name": "Şehitkamil Organize Gross",
    "city": "Gaziantep",
    "latitude": 37.1024,
    "longitude": 37.4532,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 19,
    "name": "Şahinbey Çarşı Şube",
    "city": "Gaziantep",
    "latitude": 37.0162,
    "longitude": 37.2967,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 20,
    "name": "Selçuklu Nalçacı Mağaza",
    "city": "Konya",
    "latitude": 37.8967,
    "longitude": 32.4613,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 21,
    "name": "Meram Yeni Yol Şube",
    "city": "Konya",
    "latitude": 37.8506,
    "longitude": 32.5218,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 22,
    "name": "Melikgazi Sivas Cad. Şube",
    "city": "Kayseri",
    "latitude": 38.7673,
    "longitude": 35.4412,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 23,
    "name": "Kocasinan Meydan Mağaza",
    "city": "Kayseri",
    "latitude": 38.6715,
    "longitude": 35.4259,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 24,
    "name": "İzmit Yürüyüş Yolu Şube",
    "city": "Kocaeli",
    "latitude": 40.8754,
    "longitude": 29.8989,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 25,
    "name": "Gebze Organize Sanayi Bayi",
    "city": "Kocaeli",
    "latitude": 40.8293,
    "longitude": 29.8504,
    "is_headquarters": false,
    "status": "FROZEN"
  },
  {
    "id": 26,
    "name": "Tepebaşı Espark Mağaza",
    "city": "Eskişehir",
    "latitude": 39.8204,
    "longitude": 30.4736,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 27,
    "name": "Odunpazarı Hamamyolu Şube",
    "city": "Eskişehir",
    "latitude": 39.7171,
    "longitude": 30.5779,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 28,
    "name": "Atakum Sahil Gross",
    "city": "Samsun",
    "latitude": 41.3001,
    "longitude": 36.3083,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 29,
    "name": "İlkadım Çiftlik Cad. Şube",
    "city": "Samsun",
    "latitude": 41.2628,
    "longitude": 36.2963,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 30,
    "name": "Ortahisar Meydan Mağaza",
    "city": "Trabzon",
    "latitude": 41.0464,
    "longitude": 39.7673,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 31,
    "name": "Akçaabat Sahil Şubesi",
    "city": "Trabzon",
    "latitude": 40.9679,
    "longitude": 39.6473,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 32,
    "name": "Yenişehir Pozcu Gross",
    "city": "Mersin",
    "latitude": 36.8255,
    "longitude": 34.6183,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 33,
    "name": "Mezitli Viranşehir Şube",
    "city": "Mersin",
    "latitude": 36.7827,
    "longitude": 34.6821,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 34,
    "name": "Pamukkale Çamlık Mağaza",
    "city": "Denizli",
    "latitude": 37.8278,
    "longitude": 29.0263,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 35,
    "name": "Merkezefendi Sümer Şube",
    "city": "Denizli",
    "latitude": 37.7418,
    "longitude": 29.0124,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 36,
    "name": "Adapazarı Çark Cad. Şube",
    "city": "Sakarya",
    "latitude": 40.7737,
    "longitude": 30.4056,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 37,
    "name": "Serdivan Mavi Durak Gross",
    "city": "Sakarya",
    "latitude": 40.7275,
    "longitude": 30.335,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 38,
    "name": "Bodrum Konacık Dağıtım",
    "city": "Muğla",
    "latitude": 37.2665,
    "longitude": 28.3,
    "is_headquarters": false,
    "status": "FROZEN"
  },
  {
    "id": 39,
    "name": "Fethiye Merkez Mağaza",
    "city": "Muğla",
    "latitude": 37.1709,
    "longitude": 28.4498,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 40,
    "name": "Çorlu Orion Bölge Şube",
    "city": "Tekirdağ",
    "latitude": 41.0001,
    "longitude": 27.4877,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 41,
    "name": "Süleymanpaşa Sahil Bayi",
    "city": "Tekirdağ",
    "latitude": 40.9484,
    "longitude": 27.4667,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 42,
    "name": "Efeler Adnan Menderes Şube",
    "city": "Aydın",
    "latitude": 37.8878,
    "longitude": 27.8788,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 43,
    "name": "Kuşadası Marina Gross",
    "city": "Aydın",
    "latitude": 37.8116,
    "longitude": 27.7509,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 44,
    "name": "Altıeylül Milli Kuvvetler",
    "city": "Balıkesir",
    "latitude": 39.6685,
    "longitude": 27.8653,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 45,
    "name": "Dicle Çüngüş Merkez",
    "city": "Diyarbakır",
    "latitude": 38.2094,
    "longitude": 39.2869,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 46,
    "name": "Devrek Karageriş Şubesi",
    "city": "Zonguldak",
    "latitude": 41.2194,
    "longitude": 31.9558,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 47,
    "name": "Reşadiye Dünya Ticaret",
    "city": "Tokat",
    "latitude": 40.3917,
    "longitude": 37.3364,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 48,
    "name": "Solhan Aykut Şubesi",
    "city": "Bingöl",
    "latitude": 38.9636,
    "longitude": 41.0289,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 49,
    "name": "Bomonti Ünal Şubesi",
    "city": "İstanbul",
    "latitude": 41.0598,
    "longitude": 28.9784,
    "is_headquarters": false,
    "status": "ACTIVE"
  },
  {
    "id": 50,
    "name": "Dadaş Emre Şubesi",
    "city": "Erzurum",
    "latitude": 39.9055,
    "longitude": 41.2658,
    "is_headquarters": false,
    "status": "ACTIVE"
  }
]
