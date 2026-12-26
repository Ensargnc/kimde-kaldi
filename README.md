# Kimde Kaldı

Atölyedeki hangi parça kimde, ne zaman geri gelecek?

**[Siteyi aç](https://ensargnc.github.io/kimde-kaldi/)**

![Kimde Kaldı, parça listesi](gorseller/ekran.png)

- Üye olan herkes parçaları ve kimde olduklarını görür.
- Parça alırken dönüş günü seçilir. Geciken kırmızı yazılır.
- Rafta kalmayan parça alınamaz. İki kişi son parçayı aynı anda isterse yalnızca biri alır.
- Kimse başkasının aldığı parçayı geri verilmiş gösteremez. Bu kuralları veritabanı denetliyor.

**Kullanılanlar:** React, TypeScript, Tailwind CSS, Supabase (PostgreSQL)

Kodu yapay zekâ desteğiyle geliştiriyorum.

## Açmak için

Windows'ta `baslat.bat` dosyasına çift tıkla. Ya da:

```
npm install
npm run dev
```

## Nerede ne var?

- `src/App.tsx`: giriş yapılmış mı diye bakar, ona göre ekranı seçer
- `src/ekranlar/`: giriş, parça listesi, tek parça ve "Üzerimde" ekranları
- `src/bilesenler/`: kutu, üst bölüm ve çizim gibi tekrar kullanılan parçalar
- `src/parcalar.ts`: Supabase'den parçaları getirir, alma ve geri vermeyi kaydeder
- `src/supabase.ts`: Supabase bağlantısı
- `src/tarih.ts`: tarih hesapları
- `src/index.css`: renkler
- `docs/`: yayındaki sitenin hazır hali, `npm run build` ile yenilenir
- `supabase/migrations/`: veritabanı tabloları ve kuralları
