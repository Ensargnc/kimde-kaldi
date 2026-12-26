import { encode } from 'uqr'
import { UstBolum } from '../bilesenler/UstBolum'
import type { Parca } from '../parcalar'
import { maviDugme } from '../stil'

// Etiketler hep yayındaki siteyi açsın, bilgisayardaki deneme adresini değil
const site = 'https://ensargnc.github.io/kimde-kaldi/'

// Kareleri tek bir SVG yolu olarak çizer
function QrKod({ yazi }: { yazi: string }) {
  const { data, size } = encode(yazi, { ecc: 'M', border: 2 })
  const yol = data
    .flatMap((satir, y) => satir.map((dolu, x) => (dolu ? `M${x} ${y}h1v1h-1z` : '')))
    .join('')
  return (
    <svg viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" aria-hidden="true" className="w-full">
      <path d={yol} fill="#000" />
    </svg>
  )
}

export function Etiketler({ parcalar }: { parcalar: Parca[] }) {
  return (
    <>
      <UstBolum acik="hoca">
        <div className="flex flex-wrap items-end justify-between gap-5 pt-6 pb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">QR etiketler</h1>
            <p className="mt-1 text-lg text-[#cbd5e1]">
              Yazdır, kes, kutulara yapıştır. Telefonla okutunca o parça açılır.
            </p>
          </div>
          <button type="button" onClick={() => window.print()} className={maviDugme}>
            Yazdır
          </button>
        </div>
      </UstBolum>

      <main className="mx-auto max-w-5xl px-5 py-6 print:p-0">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 print:grid-cols-4 print:gap-0">
          {parcalar.map((parca) => (
            <li
              key={parca.id}
              className="break-inside-avoid rounded-kutu border border-cizgi bg-white p-3 text-center text-black print:rounded-none print:border-dashed print:border-[#888]"
            >
              <QrKod yazi={`${site}#/parca/${parca.id}`} />
              <p className="mt-1 text-lg leading-tight font-bold wrap-break-word">{parca.ad}</p>
              {parca.yer && <p className="text-[15px]">{parca.yer}</p>}
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}
