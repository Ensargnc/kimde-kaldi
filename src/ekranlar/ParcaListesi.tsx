import { useState } from 'react'
import { ParcaKutusu } from '../bilesenler/ParcaKutusu'
import { UstBolum } from '../bilesenler/UstBolum'
import { raftaKac, type Parca } from '../parcalar'
import { gecikme } from '../tarih'

const suzgecler = ['Hepsi', 'Rafta', 'Dışarıda']

// Büyük küçük harfi Türkçeye göre eşitler (I ile ı, İ ile i karışmasın)
const kucult = (yazi: string) => yazi.toLocaleLowerCase('tr').trim()

export function ParcaListesi({ parcalar }: { parcalar: Parca[] }) {
  // React'in hafızası: bunlar değişince ekran kendiliğinden yenilenir
  const [arama, setArama] = useState('')
  const [suzgec, setSuzgec] = useState('Hepsi')

  const gorunenler = parcalar.filter((parca) => {
    const adiUyuyor = kucult(`${parca.ad} ${parca.aciklama}`).includes(kucult(arama))
    if (suzgec === 'Rafta') return adiUyuyor && raftaKac(parca) > 0
    if (suzgec === 'Dışarıda') return adiUyuyor && raftaKac(parca) === 0
    return adiUyuyor
  })

  // Üstteki üç sayı da listeden hesaplanıyor
  const disaridakiler = parcalar.flatMap((parca) => parca.alanlar)
  const sayilar = [
    { ad: 'rafta', sayi: parcalar.reduce((toplam, parca) => toplam + raftaKac(parca), 0) },
    { ad: 'dışarıda', sayi: disaridakiler.length },
    { ad: 'gecikti', sayi: disaridakiler.filter((alan) => gecikme(alan.donus) > 0).length },
  ]

  return (
    <>
      <UstBolum acik="parcalar">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-6 pb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-balance">Parçalar</h1>
            <p className="mt-1 text-lg text-[#cbd5e1]">Hangi parça kimde, ne zaman dönecek?</p>
          </div>
          <ul className="flex gap-7">
            {sayilar.map((s) => (
              <li key={s.ad} className="text-[#cbd5e1]">
                <span className="block text-3xl leading-none font-bold text-white tabular-nums">
                  {s.sayi}
                </span>
                {s.ad}
              </li>
            ))}
          </ul>
        </div>
      </UstBolum>

      <main className="mx-auto max-w-5xl px-5 py-6">
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            name="arama"
            autoComplete="off"
            aria-label="Parça ara"
            placeholder="Parça ara…"
            value={arama}
            onChange={(olay) => setArama(olay.target.value)}
            className="h-12 min-w-0 grow basis-64 rounded-[10px] border border-[#7c8aa0] bg-white px-4 text-[17px] placeholder:text-gri"
          />
          <div className="flex gap-2">
            {suzgecler.map((ad) => (
              <button
                key={ad}
                type="button"
                aria-pressed={ad === suzgec}
                onClick={() => setSuzgec(ad)}
                className={`h-12 cursor-pointer rounded-[10px] border px-4 font-semibold transition-colors ${
                  ad === suzgec
                    ? 'border-mavi bg-mavi text-white'
                    : 'border-[#7c8aa0] bg-white hover:border-mavi'
                }`}
              >
                {ad}
              </button>
            ))}
          </div>
        </div>

        {gorunenler.length > 0 ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {gorunenler.map((parca) => (
              <ParcaKutusu key={parca.id} parca={parca} />
            ))}
          </ul>
        ) : (
          <p className="py-16 text-center text-lg text-gri">
            Burada parça yok. Başka bir kelime ya da başka bir düğme dene.
          </p>
        )}

        <p className="mt-8 text-center text-[15px] text-gri">
          <a
            href="https://github.com/Ensargnc/kimde-kaldi/blob/main/public/parcalar/KAYNAK.md"
            className="underline hover:text-koyu"
          >
            Fotoğrafları kim çekti?
          </a>
        </p>
      </main>
    </>
  )
}
