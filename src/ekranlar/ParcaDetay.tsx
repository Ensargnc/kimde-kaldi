import { useState } from 'react'
import { Sekil } from '../bilesenler/Sekil'
import { UstBolum } from '../bilesenler/UstBolum'
import { raftaKac, type Parca } from '../parcalar'
import { gecikme, gunSonra, kisaTarih } from '../tarih'

const sureler = [
  { ad: '3 gün', gun: 3 },
  { ad: '1 hafta', gun: 7 },
  { ad: '2 hafta', gun: 14 },
]

type Bilgiler = {
  parca: Parca
  benId: string
  bendeKac: number
  bekliyor: boolean
  al: (donus: Date) => void
  geriVer: () => void
}

export function ParcaDetay({ parca, benId, bendeKac, bekliyor, al, geriVer }: Bilgiler) {
  const [gun, setGun] = useState(7)

  const rafta = raftaKac(parca)
  const bendeki = parca.alanlar.find((alan) => alan.kisiId === benId)
  // En erken dönecek olan en üstte
  const alanlar = [...parca.alanlar].sort((a, b) => a.donus.getTime() - b.donus.getTime())
  const siradaki = alanlar.find((alan) => gecikme(alan.donus) === 0)

  return (
    <>
      <UstBolum acik="parcalar" bendeKac={bendeKac}>
        <div className="flex items-center gap-5 pt-4 pb-8">
          <Sekil
            sekil={parca.sekil}
            bitti={rafta === 0}
            className="size-28 shrink-0 text-mavi-acik sm:size-36"
          />
          <div className="min-w-0">
            <h1 className="text-[32px] leading-tight font-bold tracking-tight text-balance">
              {parca.ad}
            </h1>
            <p className="text-lg text-[#cbd5e1]">{parca.aciklama}</p>
          </div>
        </div>
      </UstBolum>

      <main className="mx-auto grid max-w-5xl gap-4 px-5 py-6 md:grid-cols-2 md:items-start">
        <section className="rounded-kutu border border-cizgi bg-white p-5" aria-live="polite">
          {bendeki ? (
            <>
              <h2 className="text-xl font-bold">Bu parça sende</h2>
              <p className="mt-1 text-[17px] text-gri">
                {gecikme(bendeki.donus) > 0
                  ? `${gecikme(bendeki.donus)} gün gecikti, rafa geri bırak.`
                  : `${kisaTarih(bendeki.donus)} günü rafa geri bırak.`}
              </p>
              <button
                type="button"
                onClick={geriVer}
                className="mt-5 h-13 w-full cursor-pointer rounded-[10px] bg-koyu text-lg font-bold text-white transition-colors hover:bg-lacivert"
              >
                {bekliyor ? 'Bekle…' : 'Geri ver'}
              </button>
            </>
          ) : rafta > 0 ? (
            <>
              <h2 className="text-xl font-bold">Ne zaman getireceksin?</h2>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {sureler.map((sure) => (
                  <button
                    key={sure.gun}
                    type="button"
                    aria-pressed={sure.gun === gun}
                    onClick={() => setGun(sure.gun)}
                    className={`h-16 cursor-pointer rounded-[10px] border-2 leading-snug transition-colors ${
                      sure.gun === gun
                        ? 'border-mavi bg-[#e6eefd]'
                        : 'border-cizgi bg-white hover:border-mavi'
                    }`}
                  >
                    <span className="block font-semibold">{sure.ad}</span>
                    <span className="block text-[15px] text-gri">{kisaTarih(gunSonra(sure.gun))}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => al(gunSonra(gun))}
                className="mt-4 h-13 w-full cursor-pointer rounded-[10px] bg-mavi text-lg font-bold text-white transition-colors hover:bg-mavi-koyu"
              >
                {bekliyor ? 'Bekle…' : 'Ödünç al'}
              </button>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold">Şu an rafta yok</h2>
              <p className="mt-1 text-[17px] text-gri">
                {siradaki
                  ? `İlk dönecek olan ${siradaki.kisi} adlı kişide, ${kisaTarih(siradaki.donus)} günü bekleniyor.`
                  : 'Dönüşü geciken biri var, ona sorabilirsin.'}
              </p>
            </>
          )}
        </section>

        <section className="rounded-kutu border border-cizgi bg-white p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold">Kimde?</h2>
            <p className="text-gri tabular-nums">
              {parca.toplam} taneden {rafta} rafta
            </p>
          </div>
          {alanlar.length === 0 ? (
            <p className="mt-2 text-[17px] text-gri">Kimsede yok, hepsi rafta.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[#e2e8f0]">
              {alanlar.map((alan) => {
                const gec = gecikme(alan.donus)
                return (
                  <li key={alan.id} className="flex justify-between gap-3 py-3 text-[17px]">
                    <span className={`min-w-0 wrap-break-word ${alan.kisiId === benId ? 'font-bold' : ''}`}>
                      {alan.kisiId === benId ? 'Sen' : alan.kisi}
                    </span>
                    <span className={`shrink-0 ${gec > 0 ? 'font-semibold text-kirmizi' : 'text-gri'}`}>
                      {gec > 0 ? `${gec} gün gecikti` : kisaTarih(alan.donus)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </main>
    </>
  )
}
