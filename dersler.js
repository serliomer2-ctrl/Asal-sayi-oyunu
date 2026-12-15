// Matematik Macerası — matematik dışındaki dersler (MEB ortaokul 5-8. sınıf üniteleri)
// Bu derslerin soruları oyun sırasında yapay zekâ ile üretilir (her konu için sınırsız soru).
// Yeni konu eklemek için ilgili sınıfın listesine bir satır eklemek yeterli.
window.DERSLER = [
  { id: 'turkce', ad: 'Türkçe', konular: {
    5: ['Sözcükte anlam (eş, zıt, sesteş anlamlı sözcükler)', 'Kök ve ek', 'İsimler', 'Sıfatlar', 'Cümlede anlam', 'Yazım kuralları', 'Noktalama işaretleri'],
    6: ['İsim ve sıfat tamlamaları', 'Zamirler', 'Edat, bağlaç ve ünlem', 'Yapım ve çekim ekleri', 'Sözcükte anlam', 'Yazım ve noktalama'],
    7: ['Fiiller: kip ve kişi', 'Ek fiil', 'Zarflar', 'Anlatım bozuklukları', 'Cümlede anlam', 'Yazım ve noktalama'],
    8: ['Fiilimsiler', 'Cümlenin ögeleri', 'Fiillerde çatı', 'Cümle türleri', 'Söz sanatları', 'Paragrafta anlam'],
  }},
  { id: 'fen', ad: 'Fen Bilimleri', konular: {
    5: ['Güneş, Dünya ve Ay', 'Canlılar dünyası', 'Kuvvetin ölçülmesi ve sürtünme', 'Madde ve değişim', 'Işığın yayılması', 'İnsan ve çevre', 'Elektrik devre elemanları'],
    6: ['Güneş sistemi ve tutulmalar', 'Vücudumuzdaki sistemler', 'Kuvvet ve hareket', 'Madde ve ısı', 'Ses ve özellikleri', 'Elektriğin iletimi'],
    7: ['Güneş sistemi ve ötesi', 'Hücre ve bölünmeler', 'Kuvvet ve enerji', 'Saf madde ve karışımlar', 'Işığın madde ile etkileşimi', 'Canlılarda üreme, büyüme ve gelişme', 'Elektrik devreleri'],
    8: ['Mevsimler ve iklim', 'DNA ve genetik kod', 'Basınç', 'Madde ve endüstri', 'Basit makineler', 'Enerji dönüşümleri ve çevre bilimi', 'Elektrik yükleri ve elektrik enerjisi'],
  }},
  { id: 'sosyal', ad: 'Sosyal Bilgiler', konular: {
    5: ['Haklarımız ve sorumluluklarımız', 'Kültürel miras ve Anadolu medeniyetleri', 'Yaşadığımız yer ve harita bilgisi', 'Bilim ve icatlar', 'Üretim ve meslekler', 'Etkin vatandaşlık'],
    6: ['İlk Türk devletleri', 'İslamiyet ve Türkler', 'Türkiye’nin konumu ve iklimi', 'Ekonomik faaliyetler', 'Demokrasi ve yönetim', 'Türkiye ve dünya'],
    7: ['İletişim ve insan ilişkileri', 'Osmanlı Devleti’nin kuruluşu ve yükselişi', 'Nüfus ve göç', 'Bilim ve teknolojinin gelişimi', 'Ekonomi ve sosyal hayat', 'Demokrasinin serüveni'],
  }},
  { id: 'inkilap', ad: 'T.C. İnkılap Tarihi', konular: {
    8: ['Bir kahraman doğuyor', 'Milli uyanış: Bağımsızlık yolunda atılan adımlar', 'Ya istiklal ya ölüm', 'Atatürkçülük ve çağdaşlaşan Türkiye', 'Demokratikleşme çabaları', 'Atatürk dönemi Türk dış politikası', 'Atatürk’ün ölümü ve sonrası'],
  }},
  { id: 'ingilizce', ad: 'İngilizce', konular: {
    5: ['Hello!', 'My Town', 'Games and Hobbies', 'My Daily Routine', 'Health', 'Movies', 'Party Time', 'Fitness', 'The Animal Shelter', 'Festivals'],
    6: ['Life', 'Yummy Breakfast', 'Downtown', 'Weather and Emotions', 'At the Fair', 'Occupations', 'Holidays', 'Bookworms', 'Saving the Planet', 'Democracy'],
    7: ['Appearance and Personality', 'Sports', 'Biographies', 'Wild Animals', 'Television', 'Celebrations', 'Dreams', 'Public Buildings', 'Environment', 'Planets'],
    8: ['Friendship', 'Teen Life', 'In the Kitchen', 'On the Phone', 'The Internet', 'Adventures', 'Tourism', 'Chores', 'Science', 'Natural Forces'],
  }},
  { id: 'din', ad: 'Din Kültürü ve Ahlak Bilgisi', konular: {
    5: ['Allah inancı', 'Ramazan ve oruç', 'Adap ve nezaket', 'Hz. Muhammed ve aile hayatı', 'Çevremizde dinin izleri'],
    6: ['Peygamber ve ilahi kitap inancı', 'Namaz', 'Kur’an’da bir peygamber: Hz. Musa', 'Hz. Muhammed’in hayatı', 'Temel değerlerimiz'],
    7: ['Melek ve ahiret inancı', 'Hac ve kurban', 'Ahlaki davranışlar', 'Allah’ın kulu ve elçisi Hz. Muhammed', 'İslam düşüncesinde yorumlar'],
    8: ['Kader inancı', 'Zekât ve sadaka', 'Din ve hayat', 'Hz. Muhammed’in örnekliği', 'Kur’an-ı Kerim ve özellikleri'],
  }},
];
