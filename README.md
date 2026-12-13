# 🧟 SIĞINAK: Ölü Gecesi

2 boyutlu, üstten görünümlü (top-down) ev savunma ve zombi hayatta kalma oyunu. Sıfır kurulum — saf HTML5 Canvas, JavaScript ve Web Audio API ile tarayıcıda anında oynanır!

🌐 **Canlı Oyna (GitHub Pages):** https://rtizmm.github.io/zombi-oyunu/

## 🎮 Özellikler
- **Ev Savunma & Barikat Mekaniği:** 4 pencere ve 2 kapıdan oluşan sığınağı koru. Zombiler kalasları parçalayarak içeri girmeye çalışır; `E` tuşu ile hasar gören barikatları onarıp ekstra hurda kazan!
- **Dinamik Gece Atmosferi & El Feneri:** Dışarıda yağan yağmur, odalardaki sıcak lambalar, imleci takip eden el feneri ışığı, namlu flaşları ve kalıcı savaş izleri.
- **4 Farklı Silah + Yakın Dövüş + Bomba + Otomatik Taret:**
  - `1` **9mm Tabanca** (Sınırsız yedek mermi)
  - `2` **Pompalı Tüfek** (6 saçma, yüksek geri itme)
  - `3` **Taarruz Tüfeği** (Tam otomatik seri ateş)
  - `4` **Keskin Nişancı** (3 zombiyi birden deler)
  - **Sağ Tık / V:** Bıçak & Yakın İtme
  - **G:** El Bombası • **T:** Otomatik Taret Kur
- **4 Farklı Zombi Türü:** Yürüyen Zombi, Koşucu, Patlayıcı (ölünce etrafındaki zombileri de havaya uçurur) ve Zırhlı Dev.
- **Akıllı Yol Bulma (Flow-Field AI):** Zombiler evin içindeki duvar ve mobilyaların etrafından dolaşarak sana ulaşır.
- **Sığınak Tezgahı (`B`):** Kazandığın hurdalarla yeni silah, mermi, taret, bomba ve kalıcı karakter/barikat yükseltmeleri al.
- **Prosedürel Ses Motoru:** Harici ses dosyası gerektirmeyen dahili Web Audio API silah, patlama, çekiç ve zombi ses efektleri.

## ⌨️ Kontroller
| Tuş | İşlev |
| --- | --- |
| `W A S D` / Yön Tuşları | Hareket Et |
| `Fare + Sol Tık` | Nişan Al ve Ateş Et |
| `Sağ Tık` veya `V` | Bıçak / Yakın İtme |
| `Space` veya `Shift` | Hızlı Kaçış (Dash) |
| `E` | Barikat Onar / Tezgahı Aç |
| `R` | Şarjör Değiştir |
| `G` / `T` | El Bombası / Otomatik Taret |
| `1 - 4` / Fare Tekerleği | Silah Değiştir |
| `B` | Silah & Yükseltme Mağazası |
| `ESC` / `P` | Duraklat |
| `M` | Sesi Aç / Kapat |

## 🚀 Yerel Olarak Çalıştırma
`index.html` dosyasını doğrudan tarayıcıda açabilir veya herhangi bir statik sunucuyla başlatabilirsiniz:
```bash
python -m http.server 8000
```
