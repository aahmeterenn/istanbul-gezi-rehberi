# İstanbul Gezi Rehberi

- **Canlı site:** https://aahmeterenn.github.io/istanbul-gezi-rehberi/ 
- **GitHub deposu:** https://github.com/aahmeterenn/istanbul-gezi-rehberi <!-- kendi deponuzun adresi -->

CEN303 Web Mobil Programlama dersi final projesi. Herhangi bir çerçeve veya kütüphane kullanmadan, yalnızca **HTML, CSS ve JavaScript** ile hazırlanmış, çok sayfalı, duyarlı ve etkileşimli bir şehir gezi rehberi.

## Sitenin amacı

İstanbul'u ilk kez gezecek kişilerin görülmesi gereken yerleri kategoriye göre keşfetmesini, aramasını, beğendiklerini favorilere eklemesini ve gezi gününden önce anlık hava durumuna ve 7 günlük tahmine bakarak açık hava gezisi için en uygun günü seçmesini sağlar.

## Sayfalar

| Sayfa | Dosya | Açıklama |
|---|---|---|
| Ana Sayfa | `index.html` | Temaya göre gündüz/gece olan Boğaz sahnesi, arama kutusu ve kategori bağlantıları, Open-Meteo API'sinden anlık hava durumu, "en iyi gün" vurgulu 7 günlük tahmin, öne çıkan 6 mekan, gezi ipuçları |
| Gezilecek Yerler | `mekanlar.html` | 22 mekanın listesi; metinle arama, kategori filtresi, sıralama, favoriye ekleme |
| Mekan Detayı | `mekan.html?id=...` | Seçilen mekanın açıklaması, ziyaret süresi, giriş bilgisi, ipucu, OpenStreetMap bağlantısı |
| Favorilerim | `favoriler.html` | localStorage'da saklanan favori mekanlar; tek tek çıkarma veya tümünü temizleme |
| İletişim | `iletisim.html` | JavaScript ile doğrulanan iletişim formu; taslak otomatik kaydedilir |

## Klasör yapısı

```
├── index.html, mekanlar.html, mekan.html, favoriler.html, iletisim.html
├── css/style.css        → tek harici stil dosyası
├── js/common.js         → tüm sayfalarda ortak: tema, menü, fetch, favoriler, kart oluşturma
├── js/home.js           → ana sayfa (anlık hava + 7 günlük tahmin API + öne çıkanlar)
├── js/places.js         → liste sayfası (arama, filtre, sıralama)
├── js/detail.js         → detay sayfası
├── js/favorites.js      → favoriler sayfası
├── js/contact.js        → iletişim formu doğrulaması
├── data/data.json       → mekan ve kategori verisi
└── img/                 → mekan çizimleri (img/mekanlar/), ikonlar (icons.svg), ekran görüntüleri
```

## Tasarım ve animasyonlar

- **Renkler ve yazı:** İznik çinisi (kobalt, turkuaz, mercan) ve Boğaz vapurunun sarı bacası; başlıklar iskele tabelaları gibi dar ve kalın.
- **Tema:** Menünün yanındaki tek buton açık ve koyu tema arasında geçiş yapar. İlk ziyarette cihazın teması kullanılır, sonra seçim localStorage'da saklanır (`toggleTheme`, `js/common.js` 54).
- **Animasyonlar:** Vapur açılışta Boğaz'ı geçer; tema değişince güneş batıp ay doğar, pencereler yanar ve renkler yumuşakça geçer; filtre değişince kartlar yeni yerlerine kayar (`rearrangeCards`, `js/common.js` 317); üzerine gelinen kart kemer biçimini alır.
- Geçişlerin bir kısmı tarayıcının View Transitions özelliğini kullanır; desteklemeyen tarayıcıda site animasyonsuz çalışmaya devam eder.

## Gereksinimlerin karşılandığı yerler

### HTML

| Gereksinim | Nerede |
|---|---|
| En az 3 ayrı sayfa | 5 sayfa: `index.html`, `mekanlar.html`, `mekan.html`, `favoriler.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada `<nav class="main-nav">` (ör. `index.html`, 30. satır); aktif sayfa `aria-current="page"` ile işaretli |
| Anlamsal etiketler | `header` (`index.html` 19), `nav` (30), `main` (45), `section` (46), `article` (147), `footer` (168) |
| meta viewport | Tüm sayfalarda 5. satır |
| Doğrulama nitelikli form | `iletisim.html` 63. satır: `required`, `minlength="3"` (66), `type="email"` (71), `minlength="20" maxlength="500"` (87) |
| Anlamlı `alt` metni | `index.html` 145 (vapur çizimi); kart görsellerinin alt metni JS ile mekan adından üretilir (`js/common.js` 270); satır içi Boğaz çizimi `role="img"` ve `aria-label` taşır (`index.html` 66) |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | `css/style.css` (tüm sayfalar bunu kullanır) |
| CSS değişkenleri (`:root`) | 10. satır; koyu tema değişkenleri `.dark` 52. satır |
| Flexbox | `.header-inner` 283, `.menu-toggle` 303, `.card` 649, `.footer-inner` 1280 vb. |
| CSS Grid | `.card-grid` 643, `.weather-layout` 795, `.forecast-day` 880; ayrıca `.tips-grid`, `.filter-bar`, `.detail`, `.contact-layout` |
| Medya sorguları (telefon / tablet / masaüstü) | Mobil öncelikli; `@media (min-width: 600px)` 1438, `(min-width: 768px)` 1465, `(min-width: 992px)` 1501 |
| Mobilde açılıp kapanan menü | `.main-nav.is-open` 362 (hamburger butonu `.menu-toggle` 303) |
| Geçiş / animasyon | `transition` (ör. `.btn` 222), vapurun Boğaz'ı geçişi `@keyframes ferry-cross` 1334, `heart-pop` 1358, `arch-open` 1370, tema geçişi `.theme-changing` 1410 |
| `:hover` ve `:focus` | `.btn-primary:hover, .btn-primary:focus` 234, `.nav-link:hover` 388, `input:focus` 1022, `:focus-visible` 188 |
| Hareket azaltma tercihi | `@media (prefers-reduced-motion: reduce)` 1420 |

### JavaScript: DOM ve olaylar

| Gereksinim | Nerede |
|---|---|
| Harici .js, satır içi olay yok | `js/` klasörü; HTML'de hiç `onclick` vb. yok |
| `addEventListener` ile en az 3 farklı olay | `click` (`js/common.js` 68, 106), `keydown` (`js/common.js` 114), `resize`, `DOMContentLoaded`, `input` (`js/places.js` 140, `js/contact.js` 125), `change` (`js/places.js` 146), `submit` (`js/places.js` 152, `js/contact.js` 142), `focusout` |
| Diziden/JSON'dan `createElement` ile dinamik öğe | `createPlaceCard` (`js/common.js` 261); kategori butonları (`createCategoryChip`, `js/places.js` 93); 7 günlük tahmin satırları (`createForecastItem`, `js/home.js` 132) |
| Arama veya filtreleme | `getVisiblePlaces` (`js/places.js` 20): metin arama + kategori filtresi + sıralama; ana sayfadaki arama kutusu `?ara=` ile buraya bağlanır (136) |
| `classList` ile görünüm değiştirme | Açık / koyu tema (`applyTheme`, `js/common.js` 34), mobil menü (107), aktif kategori, favori butonu, hatalı form alanı |

### JavaScript: veri

| Gereksinim | Nerede |
|---|---|
| `fetch` + `async/await` | `loadGuideData` (`js/common.js` 131, `fetch` 134) → `data/data.json`; `loadWeather` (`js/home.js` 190, `fetch` 199) → Open-Meteo API |
| Yükleniyor ve hata durumu | `showLoading` (`js/common.js` 149), `showError` (163, "Tekrar dene" butonlu); kullanım: `js/home.js` 207 |
| `localStorage` | Tema tercihi (`js/common.js` 56), favoriler (`js/common.js` 214), form taslağı (`js/contact.js` 63, 73) |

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
- **`data/data.json`**: 22 mekan ve 5 kategoriden oluşan proje içi veri dosyası.
- **Google Fonts**: Sofia Sans (metin) ve Sofia Sans Extra Condensed (başlık) yazı tipleri.
- **OpenStreetMap**: detay sayfasındaki "Haritada göster" bağlantısı.
- Görseller (22 mekanın çizimi, vapur ve ikonlar) proje için hazırlanmış basit vektör çizimlerdir; dışarıdan görsel kullanılmamıştır.

## Yerelde çalıştırma

`fetch` ile `data.json` okunduğu için sayfa doğrudan dosyadan (`file://`) açılınca veriler yüklenmez (bu durumda ekranda açıklayıcı bir hata mesajı çıkar). VS Code **Live Server** eklentisiyle `index.html` açılmalıdır.

## Ekran görüntüleri

| Masaüstü – Ana sayfa | Masaüstü – İletişim |
|---|---|
| ![Masaüstü ana sayfa](img/ekran-goruntuleri/masaustu-ana-sayfa.jpg) | ![Masaüstü iletişim sayfası](img/ekran-goruntuleri/masaustu-iletisim.jpg) |

| Masaüstü – Ana sayfa (koyu tema) |
|---|
| ![Masaüstü ana sayfa, koyu tema](img/ekran-goruntuleri/masaustu-ana-sayfa-koyu.jpg) |

| Mobil – Gezilecek yerler | Mobil – Açık menü |
|---|---|
| ![Mobil mekan listesi](img/ekran-goruntuleri/mobil-mekanlar.jpg) | ![Mobilde açılan menü](img/ekran-goruntuleri/mobil-menu.jpg) |

## Yapay zekâ kullanımı beyanı

Bu projede **Claude (Anthropic) yapay zekâ asistanından** yararlanılmıştır. Ödev dökümanındaki gereksinimler asistana verilmiş; asistan sayfa yapısını, `css/style.css` stil dosyasını, `js/` klasöründeki JavaScript dosyalarını, `data/data.json` verisini, `img/` klasöründeki SVG çizimleri ve bu README'nin ilk taslağını üretmiştir. Üretilen kod tarafımdan incelenmiş, tarayıcıda (masaüstü ve mobil görünüm) test edilmiş ve gerektiğinde düzenlenmiştir. Hazır şablon veya başka bir projeden kod kopyalanmamıştır.
