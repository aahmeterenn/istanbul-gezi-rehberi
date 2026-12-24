# İstanbul Gezi Rehberi

- **Canlı site:** https://aahmeterenn.github.io/istanbul-gezi-rehberi/
- **GitHub deposu:** https://github.com/aahmeterenn/istanbul-gezi-rehberi

CEN303 Web Mobil Programlama dersi final projesi. Herhangi bir çerçeve veya kütüphane kullanmadan, yalnızca **HTML, CSS ve JavaScript** ile hazırlanmış, çok sayfalı, duyarlı ve etkileşimli bir şehir gezi rehberi.

## Sitenin amacı

İstanbul'u ilk kez gezecek kişilerin görülmesi gereken yerleri yakaya (Avrupa / Anadolu) ve kategoriye göre keşfetmesini, aramasını, beğendiklerini favorilere eklemesini, gittiği yerleri işaretleyip sonraki gezide farklı yerler seçmesini ve gezi gününden önce anlık hava durumuna ve 7 günlük tahmine bakarak açık hava gezisi için en uygun günü seçmesini sağlar.

## Sayfalar

| Sayfa | Dosya | Açıklama |
|---|---|---|
| Ana Sayfa | `index.html` | Temaya göre gündüz/gece değişen Boğaz fotoğrafı, arama kutusu ve kategori bağlantıları, Avrupa / Anadolu yakası seçimi, Open-Meteo API'sinden anlık hava durumu, "en iyi gün" vurgulu 7 günlük tahmin, öne çıkan 6 mekan, gezi ipuçları |
| Gezilecek Yerler | `mekanlar.html` | 134 mekanın listesi (her kategoride en az 26); yaka seçimi (`?yaka=avrupa` / `?yaka=anadolu`), metinle arama, kategori filtresi, sıralama, 24'er 24'er "Daha fazla göster", favoriye ekleme, "Gittim" işareti ve gidilen yerleri gizleme |
| Mekan Detayı | `mekan.html?id=...` | Seçilen mekanın açıklaması, yakası, ziyaret süresi, giriş bilgisi, ipucu, OpenStreetMap bağlantısı |
| Favorilerim | `favoriler.html` | localStorage'da saklanan favori mekanlar; tek tek çıkarma veya tümünü temizleme |
| Gittiklerim | `gittiklerim.html` | "Gittim" diye işaretlenen yerler, kaç yerin görüldüğü ve gidilmeyen yerlere bağlantı |
| İletişim | `iletisim.html` | JavaScript ile doğrulanan iletişim formu; taslak otomatik kaydedilir |
| Fotoğraf kaynakları | `kaynaklar.html` | Fotoğrafçı ve lisans listesi (sayfa altlığından açılır) |

## Klasör yapısı

```
├── index.html, mekanlar.html, mekan.html, favoriler.html, gittiklerim.html, iletisim.html, kaynaklar.html
├── css/style.css        → tek harici stil dosyası
├── js/common.js         → tüm sayfalarda ortak: tema, menü, fetch, favoriler, gidilen yerler, kart oluşturma
├── js/home.js           → ana sayfa (anlık hava + 7 günlük tahmin API + öne çıkanlar)
├── js/places.js         → liste sayfası (yaka seçimi, arama, filtre, sıralama)
├── js/detail.js         → detay sayfası
├── js/favorites.js      → favoriler sayfası
├── js/visited.js        → gittiklerim sayfası
├── js/credits.js        → fotoğraf kaynakları sayfası
├── js/contact.js        → iletişim formu doğrulaması
├── data/data.json       → mekan ve kategori verisi
└── img/                 → mekan fotoğrafları (img/mekanlar/), ikonlar (icons.svg), ekran görüntüleri
```

## Tasarım ve animasyonlar

- **Renkler ve yazı:** İznik çinisi (kobalt, turkuaz, mercan) ve Boğaz vapurunun sarı bacası; başlıklar iskele tabelaları gibi dar ve kalın.
- **Tema:** Menünün yanındaki tek buton açık ve koyu tema arasında geçiş yapar. İlk ziyarette cihazın teması kullanılır, sonra seçim localStorage'da saklanır (`toggleTheme`, `js/common.js` 61).
- **Animasyonlar:** Açılışta kemer biçimli fotoğraf açılıp yerine oturur; tema değişince gündüz fotoğrafı gece fotoğrafına yumuşakça dönüşür; filtre değişince kartlar yeni yerlerine kayar (`rearrangeCards`, `js/common.js` 370); üzerine gelinen kart kemer biçimini alır.
- Geçişlerin bir kısmı tarayıcının View Transitions özelliğini kullanır; desteklemeyen tarayıcıda site animasyonsuz çalışmaya devam eder.

## Gereksinimlerin karşılandığı yerler

### HTML

| Gereksinim | Nerede |
|---|---|
| En az 3 ayrı sayfa | 7 sayfa: `index.html`, `mekanlar.html`, `mekan.html`, `favoriler.html`, `gittiklerim.html`, `iletisim.html`, `kaynaklar.html` |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada `<nav class="main-nav">` (ör. `index.html`, 30. satır); aktif sayfa `aria-current="page"` ile işaretli |
| Anlamsal etiketler | `header` (`index.html` 19), `nav` (30), `main` (46), `section` (47), `article` (127), `footer` (148) |
| meta viewport | Tüm sayfalarda 5. satır |
| Doğrulama nitelikli form | `iletisim.html` 64. satır: `required`, `minlength="3"` (67), `type="email"` (72), `minlength="20" maxlength="500"` (88) |
| Anlamlı `alt` metni | `index.html` 70, 81 ve 124; kart fotoğraflarının alt metni `data.json`'daki `imageAlt` alanından gelir (`js/common.js` 323) |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | `css/style.css` (tüm sayfalar bunu kullanır) |
| CSS değişkenleri (`:root`) | 10. satır; koyu tema değişkenleri `.dark` 44. satır |
| Flexbox | `.header-inner` 266, `.menu-toggle` 286, `.card` 627, `.footer-inner` 1442 vb. |
| CSS Grid | `.card-grid` 621, `.side-cards` 571, `.side-switch` 1123, `.weather-layout` 873, `.forecast-day` 958; ayrıca `.tips-grid`, `.filter-bar`, `.detail`, `.contact-layout` |
| Medya sorguları (telefon / tablet / masaüstü) | Mobil öncelikli; `@media (min-width: 600px)` 1559, `(min-width: 768px)` 1605, `(min-width: 992px)` 1613 |
| Mobilde (ve tablette) açılıp kapanan menü | `.main-nav.is-open` 345 (hamburger butonu `.menu-toggle` 286) |
| Geçiş / animasyon | `transition` (ör. `.btn` 205), açılışta fotoğrafın yerine oturması `@keyframes photo-settle` 1477, `heart-pop` 1483, `arch-open` 1495, tema geçişi `.theme-changing` 1535 |
| `:hover` ve `:focus` | `.btn-primary:hover, .btn-primary:focus` 217, `.nav-link:hover` 371, `input:focus` 1101, `:focus-visible` 171 |
| Hareket azaltma tercihi | `@media (prefers-reduced-motion: reduce)` 1541 |

### JavaScript: DOM ve olaylar

| Gereksinim | Nerede |
|---|---|
| Harici .js, satır içi olay yok | `js/` klasörü; HTML'de hiç `onclick` vb. yok |
| `addEventListener` ile en az 3 farklı olay | `click` (`js/common.js` 75, 113, 304; `js/places.js` 127, 216), `keydown` (`js/common.js` 121), `resize`, `DOMContentLoaded`, `input` (`js/places.js` 194, `js/contact.js` 125), `change` (`js/places.js` 201, 210), `submit` (`js/places.js` 224, `js/contact.js` 142), `focusout` |
| Diziden/JSON'dan `createElement` ile dinamik öğe | `createPlaceCard` (`js/common.js` 314); kategori butonları (`createCategoryChip`, `js/places.js` 147); 7 günlük tahmin satırları (`createForecastItem`, `js/home.js` 132) |
| Arama veya filtreleme | `getVisiblePlaces` (`js/places.js` 26): metin arama + yaka seçimi (`setupSideSwitch`, 125) + kategori filtresi + gidilenleri gizleme (208) + sıralama; ana sayfadaki arama kutusu `?ara=` ile buraya bağlanır (190) |
| `classList` ile görünüm değiştirme | Açık / koyu tema (`applyTheme`, `js/common.js` 39), mobil menü (114), aktif yaka ve kategori, favori butonu, hatalı form alanı |

### JavaScript: veri

| Gereksinim | Nerede |
|---|---|
| `fetch` + `async/await` | `loadGuideData` (`js/common.js` 138, `fetch` 141) → `data/data.json`; `loadWeather` (`js/home.js` 190, `fetch` 199) → Open-Meteo API |
| Yükleniyor ve hata durumu | `showLoading` (`js/common.js` 156), `showError` (170, "Tekrar dene" butonlu); kullanım: `js/home.js` 207 |
| `localStorage` | Tema tercihi (`js/common.js` 63), favoriler (`js/common.js` 221), gidilen yerler (`toggleVisited`, `js/common.js` 282), form taslağı (`js/contact.js` 63, 73) |

### JavaScript: form (`js/contact.js`)

| Gereksinim | Satır |
|---|---|
| Gönderimde JS doğrulaması (`preventDefault`) | `submit` dinleyicisi 142, `event.preventDefault()` 143; kurallar `validationRules` 13 |
| Hata mesajı ilgili alanın yanında | `showFieldError` 41 → her alanın altındaki `<span class="field-error">` |
| Başarılı gönderimde geri bildirim | `showSuccessMessage` 90 |

> JS çalışıyorsa `form.noValidate = true` ile tarayıcının kendi baloncukları kapatılıp özel Türkçe mesajlar gösterilir; JS kapalıysa HTML nitelikleri (`required`, `minlength`, `type="email"`) doğrulamayı yine yapar.

### Güvenli kodlama

- Projede **hiç `innerHTML` kullanılmamıştır**; tüm metinler `textContent` ve `createElement` ile yazılır. Arama kutusuna veya forma yazılan HTML kodu çalıştırılmaz, düz metin olarak görünür.
- Kullanılan hava durumu API'si **anahtarsızdır**; depoda hiçbir API anahtarı yoktur.
- Detay sayfasındaki `id` parametresi yalnızca `data.json`'daki kayıtlarla eşleştirilir; eşleşmezse hata mesajı gösterilir.

## Kullanılan API ve kaynaklar

- **[Open-Meteo](https://open-meteo.com/)**: ücretsiz, anahtar gerektirmeyen hava durumu API'si. İstanbul koordinatları için anlık sıcaklık, hissedilen sıcaklık, nem, rüzgâr ve hava kodu ile 7 günlük en yüksek/en düşük sıcaklık, hava kodu ve yağış olasılığı tek istekle çekilir. Yağış olasılığı %40'ın altındaki günler arasından en kurusu "En iyi gün" olarak işaretlenir (`findBestDay`, `js/home.js` 100).
- **`data/data.json`**: 134 mekan, 5 kategori ve 2 yakadan oluşan proje içi veri dosyası.
- **Google Fonts**: Sofia Sans (metin) ve Sofia Sans Extra Condensed (başlık) yazı tipleri.
- **OpenStreetMap**: detay sayfasındaki "Haritada göster" bağlantısı.
- **Wikimedia Commons**: 134 mekanın ve ana sayfanın fotoğrafları. Hepsi özgür lisanslıdır; fotoğrafçı ve lisans aşağıdaki tabloda belirtilir, sitede de `kaynaklar.html` sayfasında listelenir. Fotoğraflar küçültülüp sıkıştırılmış, bazıları kırpılmıştır.
- Logo ve ikonlar proje için hazırlanmış vektör çizimlerdir.

### Fotoğraf kaynakları

| Mekan | Fotoğrafçı | Lisans |
|---|---|---|
| Ana sayfa, gündüz | [Mark Ahsmann](<https://commons.wikimedia.org/wiki/File:20131205_Istanbul_172.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Ana sayfa, gece | [Jorge1767](<https://commons.wikimedia.org/wiki/File:Bosphorus_Bridge.jpg>) | [Kamu malı](https://creativecommons.org/publicdomain/mark/1.0/) |
| Ana sayfa, ipuçları | [Nevit Dilmen](<https://commons.wikimedia.org/wiki/File:Caddebostan_1450688.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Ayasofya | [Kecags](<https://commons.wikimedia.org/wiki/File:Ayasofya_Manzaras%C4%B1.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Topkapı Sarayı | [Ray Swi-hymn](<https://commons.wikimedia.org/wiki/File:20180115_Topkapi_8175_(25290480587).jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| Sultanahmet Camii | [Rev Stan](<https://commons.wikimedia.org/wiki/File:Blue_Mosque_-_Istanbul.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Yerebatan Sarnıcı | [Diego Delso](<https://commons.wikimedia.org/wiki/File:Cisterna_Bas%C3%ADlica,_Estambul,_Turqu%C3%ADa,_2024-09-28,_DD_73-75_HDR.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Galata Kulesi | [Ahmetyi1maz](<https://commons.wikimedia.org/wiki/File:Galata_2.11.2022.jpg>) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| Kapalıçarşı | [Mickey Mystique](<https://commons.wikimedia.org/wiki/File:Bazaar_Kapal%C4%B1%C3%A7ar%C5%9F%C4%B1_in_Istanbul,_15.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Mısır Çarşısı | [Dosseman](<https://commons.wikimedia.org/wiki/File:Egyptian_Bazaar_main_corridor_in_2024_6496.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Dolmabahçe Sarayı | [Mircea Ostoia](<https://commons.wikimedia.org/wiki/File:Dolmabahce_Palacemm.jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| İstanbul Arkeoloji Müzeleri | [Metuboy](<https://commons.wikimedia.org/wiki/File:Istanbularcheology.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Belgrad Ormanı | [Ali Tekay](<https://commons.wikimedia.org/wiki/File:500px_photo_(62776331).jpeg>) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| Emirgan Korusu | [Nevit Dilmen](<https://commons.wikimedia.org/wiki/File:Emirgan_04325.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Gülhane Parkı | [Mark Ahsmann](<https://commons.wikimedia.org/wiki/File:20131205_Istanbul_011.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Balat | [Antoloji](<https://commons.wikimedia.org/wiki/File:Balat_houses.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Kız Kulesi | [Jorge Franganillo](<https://commons.wikimedia.org/wiki/File:Istanbul_K%C4%B1z_Kulesi_(54511155871)_(cropped).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Kadıköy Çarşı | [Jorge Franganillo](<https://commons.wikimedia.org/wiki/File:Istanbul_-_Kad%C4%B1k%C3%B6y_(55107618018).jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Rumeli Hisarı | [flowcomm](<https://commons.wikimedia.org/wiki/File:Istanbul,_Turkey_-_53686764072.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Süleymaniye Camii | [Jorge Franganillo](<https://commons.wikimedia.org/wiki/File:Istanbul_sunset_(54490714777).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Pierre Loti Tepesi | [Alena Belova for Exhibo](<https://commons.wikimedia.org/wiki/File:Pierre_Loti_Hill_-_View_of_the_Golden_Horn.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Ortaköy | [Moataz1997](<https://commons.wikimedia.org/wiki/File:Ortak%C3%B6y_Mosque,_Istanbul_2019.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Büyükada | [Maurice Flesier](<https://commons.wikimedia.org/wiki/File:A_house_in_B%C3%BCy%C3%BCkada.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Sahaflar Çarşısı | [Janabaevazizbek](<https://commons.wikimedia.org/wiki/File:Be%C5%9Fir_bookstore_in_Sahaflar_%C3%87ar%C5%9F%C4%B1s%C4%B1_20250507.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Eyüp Sultan Camii | [User:Darwinek](<https://commons.wikimedia.org/wiki/File:%C4%B0stanbul_5999.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Fatih Camii | [Ezzeldin.Elbaksawy](<https://commons.wikimedia.org/wiki/File:Sultan_Muhammet_Fatih_camii_(cropped).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Yeni Cami | [Jorge Franganillo](<https://commons.wikimedia.org/wiki/File:New_Mosque_in_2025_(54504109092)_(cropped).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Şehzade Camii | [Ondřej Žváček](<https://commons.wikimedia.org/wiki/File:Princova_me%C5%A1ita.jpg>) | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) |
| Nuruosmaniye Camii | [Dmitry A. Mottl](<https://commons.wikimedia.org/wiki/File:Nuruosmaniye_Camii.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Kariye Camii | [Tadam](<https://commons.wikimedia.org/wiki/File:Chora_Church_2024.jpg>) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| Küçük Ayasofya Camii | [fusion-of-horizons](<https://commons.wikimedia.org/wiki/File:Sergius_and_Bacchus.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Aya İrini | [Ninara](<https://commons.wikimedia.org/wiki/File:Hagia_Irene,_Istanbul_(52112279404)_(cropped).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Bozdoğan Kemeri | [Laima Gūtmane (simka…](<https://commons.wikimedia.org/wiki/File:Bozdo%C4%A3an_Kemeri_-_panoramio.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Çemberlitaş Sütunu | [Stegop](<https://commons.wikimedia.org/wiki/File:Coluna_de_Constantino_01-2.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Yedikule Hisarı | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2021-11_img61_Yedikule.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Şerefiye Sarnıcı | [Izabela Miszczak](<https://commons.wikimedia.org/wiki/File:Theodosius_cistern_08.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Demir Kilise (Sveti Stefan) | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2021-11_img13_StStephen_Church.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Sent Antuan Kilisesi | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2021-11_img71_StAnthony_of_Padua_Church.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Haydarpaşa Garı | [Ail Subway](<https://commons.wikimedia.org/wiki/File:Haydarpa%C5%9Fa_(2024).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Anadolu Hisarı | [flowcomm](<https://commons.wikimedia.org/wiki/File:Anadolu_Hisar%C4%B1_in_2024_(cropped).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Yoros Kalesi | [Burak Kocacinar](<https://commons.wikimedia.org/wiki/File:Yoros_Kalesi.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Mihrimah Sultan Camii (Üsküdar) | [R Prazeres](<https://commons.wikimedia.org/wiki/File:Iskele_Mosque_DSCF1117.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Yeni Valide Camii | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2021-11_img09_Yeni_Valide_Mosque.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Şemsi Paşa Camii | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2020-02_img54_%C5%9Eemsi_Pa%C5%9Fa_Mosque.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Atik Valide Camii | [Francesco Bini](<https://commons.wikimedia.org/wiki/File:Istanbul,_%C3%BCsk%C3%BCdar,_moschea_dell%27atik_valide,_1577-1583_circa,_esterno,_veduta_della_moschea_e_dei_minareti.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Büyük Çamlıca Camii | [Håkan Henriksson (Narking)](<https://commons.wikimedia.org/wiki/File:Camlica-2018-06-14.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Sirkeci Garı | [Bahnhofsfront-Istanbul-Sirkeci.jpg: Martin Dürrschnabel derivative work: Dha (talk)](<https://commons.wikimedia.org/wiki/File:Bahnhofsfront-Istanbul-Sirkeci_retouched.jpg>) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| Türk ve İslam Eserleri Müzesi | [Dosseman](<https://commons.wikimedia.org/wiki/File:Turkish_and_Islamic_Museum_1432_(cropped).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Rahmi M. Koç Müzesi | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2021-11_img14_Rahmi_Ko%C3%A7_Museum.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Sakıp Sabancı Müzesi | [Bant ist (talk)](<https://commons.wikimedia.org/wiki/File:SSM_Atli_Kosk.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Masumiyet Müzesi | [Fuzheado (talk)](<https://commons.wikimedia.org/wiki/File:The_Museum_of_Innocence.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Yıldız Sarayı | [User:Darwinek](<https://commons.wikimedia.org/wiki/File:%C4%B0stanbul_5717.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Ihlamur Kasrı | [Chapultepec](<https://commons.wikimedia.org/wiki/File:Ihlamur_Palace_Ceremonial_House_01.jpg>) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| Harbiye Askerî Müzesi | [Mirada](<https://commons.wikimedia.org/wiki/File:Askeri_muze_Istanbul.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| İstanbul Deniz Müzesi | [CeeGee](<https://commons.wikimedia.org/wiki/File:IstanbulNavalMuseum01.JPG>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Panorama 1453 Tarih Müzesi | [Yasze](<https://commons.wikimedia.org/wiki/File:Panorama1453TarihM%C3%BCzesi2024.jpg>) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| Galata Mevlevihanesi | [VikiPicture](<https://commons.wikimedia.org/wiki/File:Galata_Mevlevihanesi_M%C3%BCzesi_1.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Sadberk Hanım Müzesi | [VikiPicture](<https://commons.wikimedia.org/wiki/File:%C4%B0stanbul_Sadberk_Han%C4%B1m_M%C3%BCzesi_-_Sar%C4%B1yer,_B%C3%BCy%C3%BCkdere,_Piyasa_Cad_-_Dec_2013.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Aşiyan Müzesi | [Dr.Suskun](<https://commons.wikimedia.org/wiki/File:A%C5%9Fiyan_M%C3%BCze_Evi_2-6-2023.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| İslam Bilim ve Teknoloji Tarihi Müzesi | [Tom Worthington](<https://commons.wikimedia.org/wiki/File:Istanbul_Museum_of_The_History_of_Science_and_Technology_in_Islam.jpg>) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| Tekfur Sarayı | [Antoloji](<https://commons.wikimedia.org/wiki/File:Palace_of_the_Porphyrogenitus_2.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Aynalıkavak Kasrı | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2021-11_img66_Aynal%C4%B1kavak_Pavilion.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Beylerbeyi Sarayı | [mayanming](<https://commons.wikimedia.org/wiki/File:Beylerbeyi_Palace_(cropped).jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Küçüksu Kasrı | [Alexxx Malev](<https://commons.wikimedia.org/wiki/File:Istanbul_K%C3%BC%C3%A7%C3%BCksu_Palace_(239058277).jpeg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Hidiv Kasrı | [elif ayse](<https://commons.wikimedia.org/wiki/File:H%C4%B1div_Kasr%C4%B1.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Adalar Müzesi | [Bulent Özden & Museum of the Princes' Islands](<https://commons.wikimedia.org/wiki/File:Adalar_muzesi_hangar_binasi.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Beykoz Cam ve Billur Müzesi | [Neda Atuğ](<https://commons.wikimedia.org/wiki/File:BGCM_21.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Yıldız Parkı | [Chapultepec](<https://commons.wikimedia.org/wiki/File:Yildiz_Park_03.jpg>) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| Atatürk Arboretumu | [CeeGee](<https://commons.wikimedia.org/wiki/File:Atat%C3%BCrkArboretum_(17).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Maçka Demokrasi Parkı | [Jelican9](<https://commons.wikimedia.org/wiki/File:Ma%C3%A7ka_Demokrasi_Park%C4%B1,_October_2021_(1).jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Bebek Parkı | [Gokhan](<https://commons.wikimedia.org/wiki/File:Bebek_Park_Cafe.jpg>) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| Sanatçılar Parkı | [Deniz Istanbul](<https://commons.wikimedia.org/wiki/File:T%C3%BCrkan_%C5%9Eoray_Artists%27_Park.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Ulus Parkı | [Nevit Dilmen (talk)](<https://commons.wikimedia.org/wiki/File:Istanbul_Bogazici_Ulus_view_3690-3699.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Baltalimanı Japon Bahçesi | [EArhan7](<https://commons.wikimedia.org/wiki/File:Baltaliman%C4%B1_Japon_Bah%C3%A7esi.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Kilyos | [Udoweier](<https://commons.wikimedia.org/wiki/File:TuerkeiKilyosSchwarzeMeer.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Büyükçekmece Gölü | [Maderibeyza](<https://commons.wikimedia.org/wiki/File:G%C3%BCrp%C4%B1nar%27dan_B%C3%BCy%C3%BCk%C3%A7ekmece_G%C3%B6l%C3%BC.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Çamlıca Tepesi | [POLISEO](<https://commons.wikimedia.org/wiki/File:Bosphorus_Bridge,_Istanboul.jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| Fethi Paşa Korusu | [Ekolojist](<https://commons.wikimedia.org/wiki/File:Fethipasa4.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Göztepe 60. Yıl Parkı | [Basak](<https://commons.wikimedia.org/wiki/File:20240415_G%C3%B6ztepe_60_Y%C4%B1l_park%C4%B1.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Fenerbahçe Parkı | [Kadı](<https://commons.wikimedia.org/wiki/File:Fenerbah%C3%A7e_Park_(20042026)_02.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Polonezköy | [Hamdigumus](<https://commons.wikimedia.org/wiki/File:Polonezk%C3%B6y_2015-1.jpg>) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| Aydos Tepesi | [The original uploader was Cemyildiz at English Wikipedia.](<https://commons.wikimedia.org/wiki/File:Aydos_800x524.jpg>) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| Nezahat Gökyiğit Botanik Bahçesi | [Nevit Dilmen](<https://commons.wikimedia.org/wiki/File:Tema_Nezahat_Gokyigit_Park_05204-a.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Riva | [Justinianus](<https://commons.wikimedia.org/wiki/File:Riva_Kalesi_i%C3%A7i_06.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Ağva | [Nedim Ardoğa](<https://commons.wikimedia.org/wiki/File:A%C4%9Fva_Ye%C5%9Fil%C3%A7ay_%C4%B0stanbul_Province.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Şile Feneri | [User:Darwinek](<https://commons.wikimedia.org/wiki/File:%C5%9Eile_6921.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Heybeliada | [Maurice Flesier](<https://commons.wikimedia.org/wiki/File:Heybeliada_from_B%C3%BCy%C3%BCkada.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Burgazada | [Ravages](<https://commons.wikimedia.org/wiki/File:Burgazada-sokak.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Kınalıada | [Anil Öztas](<https://commons.wikimedia.org/wiki/File:Istanbul_(TR),_K%C4%B1nal%C4%B1ada,_Hafen_--_2024_--_0452.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| İstiklal Caddesi | [Mark Ahsmann](<https://commons.wikimedia.org/wiki/File:Istiklal_Avenue_in_Istanbul_-_Turkey.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Çiçek Pasajı | [Baristarim at English Wikipedia](<https://commons.wikimedia.org/wiki/File:Istanbul_%C3%87i%C3%A7ek_Pasaj%C4%B1_-_Cit%C3%A9_de_Pera.jpg>) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| Avrupa Pasajı | [Benreis](<https://commons.wikimedia.org/wiki/File:Avrupa_Pasaj%C4%B1_(2).JPG>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Suriye Pasajı | [Another Believer](<https://commons.wikimedia.org/wiki/File:Istanbul,_Turkey_(November_2023)_-_466.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Atlas Pasajı | [Basak](<https://commons.wikimedia.org/wiki/File:Atlas_Sinemas%C4%B1,_%C4%B0stanbul_Sinema_M%C3%BCzesi.jpg>) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| Mahmutpaşa Çarşısı | [David Berkowitz from New York, NY, USA](<https://commons.wikimedia.org/wiki/File:Istanbul,_Turkey_(10582422046).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Tahtakale | [HALUK COMERTEL](<https://commons.wikimedia.org/wiki/File:%C4%B0stanbul-Tahtakale_-_panoramio.jpg>) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| İstinyePark | [Maurice Flesier](<https://commons.wikimedia.org/wiki/File:%C4%B0stinye_Park.jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Zorlu Center | [Emre Arolat Architecture](<https://commons.wikimedia.org/wiki/File:EAA_Zorlu_Center.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Cevahir AVM | [CherryX](<https://commons.wikimedia.org/wiki/File:Cevahir_Shopping_Mall_in_Istanbul.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Kanyon | [Artemco](<https://commons.wikimedia.org/wiki/File:Kanyon_Ofis_ve_Al%C4%B1%C5%9Fveri%C5%9F_Merkezi.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Akmerkez | [Nevit Dilmen](<https://commons.wikimedia.org/wiki/File:Akmerkez_1040.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Galataport | [Antoloji](<https://commons.wikimedia.org/wiki/File:Galataport_night.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| İstanbul Sapphire | [Artemco](<https://commons.wikimedia.org/wiki/File:Istanbul_Sapphire_02.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| MetroCity | [Robot8A](<https://commons.wikimedia.org/wiki/File:Levent_Financial_District.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Büyük Valide Han | [Robert Prazeres](<https://commons.wikimedia.org/wiki/File:Buyuk_valide_han_DSCF1381.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Abdi İpekçi Caddesi | [Metuboy](<https://commons.wikimedia.org/wiki/File:VakkoStore.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Bağdat Caddesi | [Wiki leylek](<https://commons.wikimedia.org/wiki/File:Ba%C4%9Fdat_St._Kad%C4%B1k%C3%B6y_6_July_2024_(4).jpg>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Capitol AVM | [The original uploader was Yalhi at Turkish Wikipedia.](<https://commons.wikimedia.org/wiki/File:Capitol_AVM.jpg>) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| Tepe Nautilus | [CeeGee](<https://commons.wikimedia.org/wiki/File:TepeNautilus_03.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Çukurcuma | [Jokesolid](<https://commons.wikimedia.org/wiki/File:%C3%87ukurcuma_Caddesi_with_Galata_tower.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Laleli | [Sefer azeri](<https://commons.wikimedia.org/wiki/File:Lal%C9%99li_k%C3%BClliyy%C9%99si.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Fener | [User:Vmenkov](<https://commons.wikimedia.org/wiki/File:A_street_in_Phanar_-_P1030378.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Bebek | [Ahmetbilgin208](<https://commons.wikimedia.org/wiki/File:A_Curve_In_Bebek.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Arnavutköy (Beşiktaş) | [Özgür Okkalı](<https://commons.wikimedia.org/wiki/File:Arnavutkoy-SA400006.jpg>) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| Tarabya | [Christian Koehn (fragwürdig)](<https://commons.wikimedia.org/wiki/File:Sommerhaus_der_dt_botschaft_in_tarabya_istanbul.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Yeniköy | [Julien Maury](<https://commons.wikimedia.org/wiki/File:Istanbul_(48985775426).jpg>) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| Rumeli Kavağı | [Josep Renalias](<https://commons.wikimedia.org/wiki/File:Rumeli_Kavagi.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Karaköy | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2020-02_img46_Galata_Bridge_and_Tower.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en) |
| Cihangir | [Esme Vos from San Francisco and Amsterdam, Netherlands](<https://commons.wikimedia.org/wiki/File:View_from_Cihangir.jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Taksim Meydanı | [Jorge Franganillo](<https://commons.wikimedia.org/wiki/File:Istanbul_Taksim_Square_(54515155507).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Nişantaşı | [Metuboy](<https://commons.wikimedia.org/wiki/File:Ni%C5%9Fanta%C5%9F%C4%B1_Abdi_%C4%B0pek%C3%A7i_Avenue.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Eminönü | [Jorge Láscar from Australia](<https://commons.wikimedia.org/wiki/File:Emin%C3%B6n%C3%BC_(8394894494).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Sultanahmet Meydanı | [Ninara](<https://commons.wikimedia.org/wiki/File:Sultanahmet_Square,_Obelisk_of_Theodosius,_Istanbul_(52121868925).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Kumkapı | [Jwslubbock](<https://commons.wikimedia.org/wiki/File:Istanbul_photos_by_J.Lubbock_2014_77.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Galata Köprüsü | [Rrburke](<https://commons.wikimedia.org/wiki/File:Galata_Bridge_from_Galata_Tower.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Kuzguncuk | [İhsan Deniz Kılıçoğlu](<https://commons.wikimedia.org/wiki/File:Kuzguncuk_2.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Çengelköy | [İhsan Deniz Kılıçoğlu](<https://commons.wikimedia.org/wiki/File:%C3%87engelk%C3%B6y.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Beylerbeyi | [İhsan Deniz Kılıçoğlu](<https://commons.wikimedia.org/wiki/File:Beylerbeyi_Harbour.JPG>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Kanlıca | [Kurmanbek](<https://commons.wikimedia.org/wiki/File:Kanl%C4%B1ca_Pier.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Anadolu Kavağı | [Javier Losa](<https://commons.wikimedia.org/wiki/File:Istanbul_PB096519raw_(4118526087).jpg>) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Salacak | [A.Cihan CÖMERTEL](<https://commons.wikimedia.org/wiki/File:Istanbul,_%C4%B0stanbul,_Turkey_-_panoramio_(61).jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Kandilli | [Evrifaessa](<https://commons.wikimedia.org/wiki/File:Kandilli_%C4%B0skelesi_2020.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Şile | [Janko Hoener](<https://commons.wikimedia.org/wiki/File:Strand_in_%C5%9Eile.jpg>) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| Anadolu Feneri | [Recep Cirik](<https://commons.wikimedia.org/wiki/File:Anadolu_Feneri_(47460566).jpeg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Çamlıca Kulesi | [Metuboy](<https://commons.wikimedia.org/wiki/File:%C3%87aml%C4%B1caTower.jpg>) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Florya Atatürk Deniz Köşkü | [Stambouliote](<https://commons.wikimedia.org/wiki/File:Florya001.jpg>) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| Atatürk Müzesi (Şişli) | [A.Savin](<https://commons.wikimedia.org/wiki/File:Istanbul_asv2021-11_img69_Atat%C3%BCrk_Museum.jpg>) | [Free Art License](https://artlibre.org/licence/lal/en/) |

## Yerelde çalıştırma

`fetch` ile `data.json` okunduğu için sayfa doğrudan dosyadan (`file://`) açılınca veriler yüklenmez (bu durumda ekranda açıklayıcı bir hata mesajı çıkar). VS Code **Live Server** eklentisiyle `index.html` açılmalıdır.

## Ekran görüntüleri

| Masaüstü – Ana sayfa | Masaüstü – İletişim |
|---|---|
| ![Masaüstü ana sayfa](img/ekran-goruntuleri/masaustu-ana-sayfa.jpg) | ![Masaüstü iletişim sayfası](img/ekran-goruntuleri/masaustu-iletisim.jpg) |

| Masaüstü – Ana sayfa (koyu tema) | Masaüstü – Yaka seçimi |
|---|---|
| ![Masaüstü ana sayfa, koyu tema](img/ekran-goruntuleri/masaustu-ana-sayfa-koyu.jpg) | ![Avrupa ve Anadolu yakası kartları](img/ekran-goruntuleri/masaustu-yakalar.jpg) |

| Masaüstü – Öne çıkan yerler | Masaüstü – Mekan detayı |
|---|---|
| ![Fotoğraflı öne çıkan yerler](img/ekran-goruntuleri/masaustu-one-cikanlar.jpg) | ![Kız Kulesi detay sayfası](img/ekran-goruntuleri/masaustu-detay.jpg) |

| Masaüstü – Önceden gittikleriniz |
|---|
| ![Gidilen yerler sayfası](img/ekran-goruntuleri/masaustu-gittiklerim.jpg) |

| Mobil – Gezilecek yerler | Mobil – Açık menü |
|---|---|
| ![Mobil mekan listesi](img/ekran-goruntuleri/mobil-mekanlar.jpg) | ![Mobilde açılan menü](img/ekran-goruntuleri/mobil-menu.jpg) |

## Yapay zekâ kullanımı beyanı

Bu projede **Claude (Anthropic) yapay zekâ asistanından** yararlanılmıştır. Ödev dokümanındaki gereksinimler asistana verilmiş; asistan sayfa yapısını, `css/style.css` stil dosyasını, `js/` klasöründeki JavaScript dosyalarını, `data/data.json` verisini (mekan açıklamaları ve ipuçları dahil), `img/` klasöründeki SVG logo ve ikonları ve bu README'nin ilk taslağını üretmiştir. Wikimedia Commons'taki fotoğrafların bulunması, kırpılması ve küçültülmesi de asistanla yapılmıştır. Üretilen kod tarafımdan incelenmiş, tarayıcıda (masaüstü ve mobil görünüm) test edilmiş ve gerektiğinde düzenlenmiştir. Hazır şablon veya başka bir projeden kod kopyalanmamıştır.
