# Işıyan Lilyum

Tarayıcıda canlı çizilen, ASCII karakterlerden oluşan bir lilyum buketi. Video ya da hazır görsel yok: her kare JavaScript ile hesaplanır, WebGL ile ekrana basılır.

Hobi amaçlı bir çalışmadır. [Halil Çolak](https://halilcolak.vercel.app/kaynak-kodlar/isiyan-lilyum)'ın Python ve Pygame ile yazdığı özgün animasyonun web uyarlamasıdır.

<img src="onizleme.jpg" alt="Duman içinde ışıyan pembe lilyumların ASCII görüntüsü" width="300">

## Özellikler

- **Etkileşimli:** ekranı sürükleyince buket döner, bırakınca yavaşlayarak durur.
- **Tam ekran:** telefonda ve masaüstünde ekranın tamamını doldurur.
- **Cihaza uyumlu:** açılışta cihazın hızını ölçer, gerekirse harf yoğunluğunu düşürüp akıcılığı korur.
- **Bağımlılık yok:** kütüphane ve derleme adımı yoktur, iki dosyadan oluşur.

## Kontroller

| Girdi | İşlev |
| --- | --- |
| Sürükleme (fare veya parmak) | Buketi döndürür |
| Boşluk | Duraklatır, devam ettirir |
| R | Animasyonu ve açıyı sıfırlar |

## Çalıştırma

`index.html` dosyasını tarayıcıda açmak yeterlidir. Herhangi bir statik sunucuda (örneğin GitHub Pages) olduğu gibi yayınlanabilir.

## Nasıl çalışır

1. Çiçekler, saplar ve lifler üç boyutlu nokta bulutu olarak bir kez üretilir.
2. Her karede noktalar döndürülür ve ışıkları düştükleri harf hücresinde toplanır.
3. Duman, hücre başına gürültü fonksiyonlarıyla hesaplanır.
4. Hücrenin parlaklığına ve türüne göre bir karakter seçilir (`.`, `:`, `+`, `*`, `#` gibi).
5. WebGL, karakterleri ve etraflarındaki ışımayı ekranın gerçek çözünürlüğünde çizer.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `index.html` | Sayfa |
| `lilyum.js` | Animasyonun tamamı (JavaScript ve WebGL) |
| `python/glowing_lilies.py` | Halil Çolak'ın özgün Python kodu, değiştirilmeden |

## Kullanım ve katkı

Web uyarlamasını dilediğiniz gibi kullanabilir, değiştirebilir ve paylaşabilirsiniz. Özgün tasarım ve Python kodu Halil Çolak'a aittir; kullanırken kaynak göstermeniz rica olunur.
