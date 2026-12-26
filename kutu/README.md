# Kart okuyuculu kutu

Öğrenci kartını kutuya okutur. Parça onda yoksa kapak açılır ve siteye "aldı" diye yazılır, dönüş günü 1 hafta sonrasıdır. Parça ondaysa kapak yine açılır ve "geri verdi" diye yazılır.

Kod derlendi ve sunucu tarafı denendi, ama **gerçek devrede henüz denenmedi.**

## Gerekenler

- ESP32 Dev Module
- RC522 kart okuyucu ve MIFARE kart (13.56 MHz)
- SG90 servo motor
- 1 yeşil ve 1 kırmızı LED, 2 tane 220 Ω direnç
- Aktif buzzer
- Breadboard ve kablolar

## Bağlantı

![Bağlantı şeması](baglanti-semasi.svg)

RC522 **3.3V** ile çalışır, 5V verirsen bozulur.

## Kurulum

1. Sitede **Hoca > Kutular** sayfasından kutuyu ekle, çıkan anahtarı kopyala.
2. `kimde_kaldi_kutu/ayarlar.ornek.h` dosyasının kopyasını `ayarlar.h` adıyla kaydet. Wifi bilgilerini ve anahtarı içine yaz.
3. Arduino IDE'de Kart Yöneticisi'nden **esp32** (Espressif), Kütüphane Yöneticisi'nden **MFRC522**, **ESP32Servo** ve **ArduinoJson** kur.
4. `kimde_kaldi_kutu.ino` dosyasını aç, kart olarak **ESP32 Dev Module** seç, yükle.
5. Bir kart okut. Sitedeki Kutular sayfasında kart numarası çıkar, kimin olduğunu seç.

ESP32 yalnızca 2.4 GHz wifi'ye bağlanır. Kullanıcı adı ve şifre soran okul ağlarına bu kodla bağlanamaz, denerken telefonun internetini paylaş.

## Işıklar ve sesler

| Ne oldu? | Anlamı |
| --- | --- |
| Açılışta 2 kısa bip | Hazır |
| Yeşil ışık, kapak açılır | Aldın ya da geri verdin |
| Kırmızı, 2 bip | Parça rafta kalmamış |
| Kırmızı, 3 bip | Kart kimseyle eşleşmemiş |
| Kırmızı, 4 bip | İnternet yok ya da anahtar yanlış |
| Kırmızı, 5 bip | Kart okuyucu bulunamadı, kablolara bak |

## Sınırı

Kutu kart numarasına bakıyor. Kart numarası kopyalanabildiği için bu, atölye içi takip için yeterli ama pahalı eşya kilidi olarak yetmez.
