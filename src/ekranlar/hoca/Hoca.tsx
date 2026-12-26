import { useCallback, useEffect, useState } from 'react'
import { UstBolum } from '../../bilesenler/UstBolum'
import * as is from '../../hoca'
import { geriVer, hataYazisi, type Parca, type ProjeSeti } from '../../parcalar'
import { sadeDugme } from '../../stil'
import { Durum } from './Durum'
import { KutuYonetimi } from './KutuYonetimi'
import { ParcaYonetimi } from './ParcaYonetimi'
import { SetYonetimi } from './SetYonetimi'
import { UyeYonetimi } from './UyeYonetimi'

const sayfalar = [
  { ad: 'Durum', adres: '#/hoca' },
  { ad: 'Parçalar', adres: '#/hoca/parcalar' },
  { ad: 'Setler', adres: '#/hoca/setler' },
  { ad: 'Üyeler', adres: '#/hoca/uyeler' },
  { ad: 'Kutular', adres: '#/hoca/kutular' },
]

type Bilgiler = {
  adres: string
  parcalar: Parca[]
  setler: ProjeSeti[]
  benId: string
  bekliyor: boolean
  yap: (is: () => Promise<void>) => Promise<boolean>
}

export function Hoca({ adres, parcalar, setler, benId, bekliyor, yap }: Bilgiler) {
  const [bilgi, setBilgi] = useState<is.HocaBilgisi | null>(null)
  const [hata, setHata] = useState('')

  const yenile = useCallback(async () => {
    try {
      setBilgi(await is.hocaBilgisiGetir())
      setHata('')
    } catch (e) {
      setHata(hataYazisi(e))
    }
  }, [])

  // parcalar her değiştiğinde (biri alınca, düzenlenince) buradakileri de yenile
  useEffect(() => {
    void yenile()
  }, [yenile, parcalar])

  const kutuEkle = async (ad: string, parcaId: string) => {
    let anahtar: string | null = null
    await yap(async () => {
      anahtar = await is.kutuEkle(ad, parcaId)
    })
    return anahtar
  }

  return (
    <>
      <UstBolum acik="hoca">
        <div className="pt-6 pb-6">
          <h1 className="text-4xl font-bold tracking-tight">Hoca ekranı</h1>
          <nav aria-label="Hoca menüsü" className="mt-4 flex flex-wrap gap-2">
            {sayfalar.map((s) => (
              <a
                key={s.adres}
                href={s.adres}
                aria-current={s.adres === adres ? 'page' : undefined}
                className={`flex h-11 items-center rounded-[10px] px-4 font-semibold ${
                  s.adres === adres ? 'bg-white text-koyu' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                {s.ad}
              </a>
            ))}
          </nav>
        </div>
      </UstBolum>

      <main className="mx-auto max-w-5xl px-5 py-6">
        {!bilgi ? (
          <div role="status" className="py-10 text-center text-lg">
            {hata || 'Bilgiler geliyor…'}
            {hata && (
              <button type="button" onClick={yenile} className={`${sadeDugme} mx-auto mt-4 block`}>
                Tekrar dene
              </button>
            )}
          </div>
        ) : adres === '#/hoca/parcalar' ? (
          <ParcaYonetimi
            parcalar={parcalar}
            bekliyor={bekliyor}
            ekle={(form, resim) => yap(() => is.parcaEkle(form, parcalar.length + 1, resim))}
            duzenle={(parca, form, resim) => yap(() => is.parcaDuzenle(parca, form, resim))}
            arsivle={(id, arsiv) => yap(() => is.parcaArsivle(id, arsiv))}
          />
        ) : adres === '#/hoca/setler' ? (
          <SetYonetimi
            setler={setler}
            parcalar={parcalar}
            bekliyor={bekliyor}
            ekle={(ad, aciklama, secilen) => yap(() => is.setEkle(ad, aciklama, secilen))}
            sil={(id) => yap(() => is.setSil(id))}
          />
        ) : adres === '#/hoca/uyeler' ? (
          <UyeYonetimi
            uyeler={bilgi.uyeler}
            parcalar={parcalar}
            benId={benId}
            bekliyor={bekliyor}
            rolVer={(id, rol) => yap(() => is.rolVer(id, rol))}
            kartSil={(kartNo) => yap(() => is.kartSil(kartNo))}
          />
        ) : adres === '#/hoca/kutular' ? (
          <KutuYonetimi
            kutular={bilgi.kutular}
            uyeler={bilgi.uyeler}
            parcalar={parcalar}
            bekliyor={bekliyor}
            yenile={yenile}
            ekle={kutuEkle}
            sil={(id) => yap(() => is.kutuSil(id))}
            kartEsle={(kartNo, kisiId) => yap(() => is.kartEsle(kartNo, kisiId))}
          />
        ) : (
          <Durum
            parcalar={parcalar}
            alinma={bilgi.alinma}
            bekliyor={bekliyor}
            teslimAl={(id) => yap(() => geriVer(id))}
            arizaKapat={(id, hurda) => yap(() => is.arizaKapat(id, hurda))}
          />
        )}
      </main>
    </>
  )
}
