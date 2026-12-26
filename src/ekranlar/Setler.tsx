import { useState } from 'react'
import { Gorsel } from '../bilesenler/Gorsel'
import { SureSec } from '../bilesenler/SureSec'
import { UstBolum } from '../bilesenler/UstBolum'
import { raftaKac, type Parca, type ProjeSeti } from '../parcalar'
import { beyazKutu, maviDugme } from '../stil'
import { gunSonra } from '../tarih'

type Bilgiler = {
  setler: ProjeSeti[]
  parcalar: Parca[]
  benId: string
  bekliyor: boolean
  al: (set: ProjeSeti, donus: Date) => void
}

export function Setler({ setler, parcalar, benId, bekliyor, al }: Bilgiler) {
  const [gun, setGun] = useState(7)

  return (
    <>
      <UstBolum acik="setler">
        <div className="pt-6 pb-8">
          <h1 className="text-4xl font-bold tracking-tight">Proje setleri</h1>
          <p className="mt-1 text-lg text-[#cbd5e1]">Projeyi seç, bütün parçaları birden al.</p>
        </div>
      </UstBolum>

      <main className="mx-auto max-w-5xl px-5 py-6">
        {setler.length === 0 ? (
          <p className="py-16 text-center text-lg text-gri">Hoca henüz set eklemedi.</p>
        ) : (
          <>
            <section className="max-w-md">
              <h2 className="mb-3 text-xl font-bold">Ne zaman getireceksin?</h2>
              <SureSec gun={gun} sec={setGun} />
            </section>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {setler.map((set) => (
                <SetKutusu
                  key={set.id}
                  set={set}
                  icindekiler={parcalar.filter((p) => set.parcaIdleri.includes(p.id))}
                  benId={benId}
                  bekliyor={bekliyor}
                  al={() => al(set, gunSonra(gun))}
                />
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  )
}

type KutuBilgileri = {
  set: ProjeSeti
  icindekiler: Parca[]
  benId: string
  bekliyor: boolean
  al: () => void
}

function SetKutusu({ set, icindekiler, benId, bekliyor, al }: KutuBilgileri) {
  const satirlar = icindekiler.map((parca) => {
    const bende = parca.alanlar.some((alan) => alan.kisiId === benId)
    const yok = !bende && (parca.arsiv || raftaKac(parca) === 0)
    return { parca, bende, yok }
  })
  const alinacak = satirlar.filter((s) => !s.bende).length
  const eksik = satirlar.filter((s) => s.yok).length

  return (
    <li className={`${beyazKutu} flex flex-col`}>
      <h2 className="text-xl font-bold">{set.ad}</h2>
      <p className="mt-1 text-[17px] text-gri">{set.aciklama}</p>
      <ul className="mt-3 mb-5 divide-y divide-[#e2e8f0]">
        {satirlar.map(({ parca, bende, yok }) => (
          <li key={parca.id} className="flex items-center gap-3 py-2 text-[17px]">
            <Gorsel parca={parca} className="size-11 shrink-0 text-mavi" />
            <a href={`#/parca/${parca.id}`} className="min-w-0 grow font-semibold hover:underline">
              {parca.ad}
            </a>
            <span className={yok ? 'font-semibold text-kirmizi' : 'text-gri'}>
              {bende ? 'Sende' : yok ? 'Rafta yok' : 'Rafta'}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        {alinacak === 0 ? (
          <p className="font-semibold">Setin tamamı sende.</p>
        ) : eksik > 0 ? (
          <p className="text-gri">Eksik parça var, rafa dönünce seti alabilirsin.</p>
        ) : (
          <button type="button" disabled={bekliyor} onClick={al} className={`${maviDugme} w-full`}>
            {alinacak === satirlar.length ? 'Hepsini al' : `Kalan ${alinacak} parçayı al`}
          </button>
        )}
      </div>
    </li>
  )
}
