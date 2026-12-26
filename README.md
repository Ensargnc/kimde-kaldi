# Kimde Kaldı

Atölyedeki hangi parça kimde, ne zaman geri gelecek?

**[Siteyi aç](https://ensargnc.github.io/kimde-kaldi/)**

![Kimde Kaldı, parça listesi](gorseller/ekran.png)

- Üye olan herkes parçaları ve kimde olduklarını görür.
- Parça alırken dönüş günü seçilir. Geciken kırmızı yazılır.
- Rafta kalmayan parça alınamaz. İki kişi son parçayı aynı anda isterse yalnızca biri alır.
- Proje seti seçince gereken bütün parçalar tek tuşla alınır.
- Bozuk çıkan parça bildirilir, tamir edilene kadar rafta sayılmaz.
- Her parçanın QR etiketi var, telefonla okutunca o parça açılır.
- Hoca ekranında kimde ne olduğu, gecikenler ve arızalılar görünür. Parçalar ve setler de oradan düzenlenir.
- Bir öğrenci başkasının aldığı parçayı geri verilmiş gösteremez, bunu yalnızca hoca yapabilir. Bu kuralları veritabanı denetliyor.

![Hoca ekranı](gorseller/hoca.png)

## Kart okuyuculu kutu

ESP32 ve RC522 ile çalışan kutuya öğrenci kartını okutunca kapak açılır, alma ya da geri verme siteye yazılır. Kodu, bağlantı şeması ve kurulumu [kutu](kutu/) klasöründe. Kod derlendi, gerçek devrede henüz denenmedi.

![Bağlantı şeması](kutu/baglanti-semasi.svg)

**Kullanılanlar:** React, TypeScript, Tailwind CSS, Supabase (PostgreSQL), ESP32 (C++)

Kodu yapay zekâ desteğiyle geliştiriyorum.

## Açmak için

Windows'ta `baslat.bat` dosyasına çift tıkla. Ya da:

```
npm install
npm run dev
```

## Nerede ne var?

- `src/App.tsx`: giriş yapılmış mı diye bakar, ona göre ekranı seçer
- `src/ekranlar/`: giriş, parça listesi, tek parça, setler ve "Üzerimde" ekranları
- `src/ekranlar/hoca/`: hoca ekranının sayfaları
- `src/bilesenler/`: kutu, üst bölüm ve çizim gibi tekrar kullanılan parçalar
- `src/parcalar.ts`: Supabase'den parçaları getirir, alma ve geri vermeyi kaydeder
- `src/fotoYukle.ts`: hocanın çektiği fotoğrafı küçültüp yükler
- `src/hoca.ts`: yalnızca hocanın yapabildiği işler
- `src/supabase.ts`: Supabase bağlantısı
- `src/tarih.ts`: tarih hesapları
- `public/parcalar/`: parça fotoğrafları, [kimin çektiği](public/parcalar/KAYNAK.md)
- `src/index.css`: renkler
- `docs/`: yayındaki sitenin hazır hali, `npm run build` ile yenilenir
- `kutu/`: kart okuyuculu kutunun kodu
- `supabase/migrations/`: veritabanı tabloları ve kuralları
