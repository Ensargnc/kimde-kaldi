import { Sekil } from '../bilesenler/Sekil'
import { UstBolum } from '../bilesenler/UstBolum'
import type { Parca } from '../parcalar'
import { gecikme, kisaTarih } from '../tarih'

type Bilgiler = {
  parcalar: Parca[]
  benId: string
  bekliyor: boolean
  geriVer: (parca: Parca) => void
  sonVerilen: string | null // az önce geri verilen parçanın adı
  geriAl: () => void
}

export function Uzerimde({ parcalar, benId, bekliyor, geriVer, sonVerilen, geriAl }: Bilgiler) {
  // Bütün parçalardan sadece bende olanları seç, en acil olan üstte
  const bendekiler = parcalar
    .flatMap((parca) =>
      parca.alanlar
        .filter((alan) => alan.kisiId === benId)
        .map((alan) => ({ parca, donus: alan.donus, gec: gecikme(alan.donus) })),
    )
    .sort((a, b) => a.donus.getTime() - b.donus.getTime())

  const geciken = bendekiler.filter((b) => b.gec > 0).length

  return (
    <>
      <UstBolum acik="uzerimde" bendeKac={bendekiler.length}>
        <div className="pt-6 pb-8">
          <h1 className="text-4xl font-bold tracking-tight">Üzerimde</h1>
          <p className="mt-1 text-lg text-[#cbd5e1]">
            {bendekiler.length === 0
              ? 'Üzerinde parça yok.'
              : `${bendekiler.length} parça sende${geciken > 0 ? `, ${geciken} tanesi gecikti` : ''}.`}
          </p>
        </div>
      </UstBolum>

      <main className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-6">
        <div aria-live="polite">
          {sonVerilen && (
            <p className="flex items-center justify-between gap-3 rounded-[10px] bg-[#dbe7fd] py-1.5 pr-1.5 pl-4 text-[17px]">
              {sonVerilen} rafa döndü.
              <button
                type="button"
                onClick={geriAl}
                className="h-11 shrink-0 cursor-pointer rounded-lg px-3 font-semibold text-mavi-koyu hover:bg-white"
              >
                Geri al
              </button>
            </p>
          )}
        </div>

        {bendekiler.length === 0 ? (
          <a
            href="#/"
            className="flex h-13 items-center justify-center self-start rounded-[10px] bg-mavi px-6 text-lg font-bold text-white hover:bg-mavi-koyu"
          >
            Parçalara bak
          </a>
        ) : (
          <ul className="divide-y divide-[#e2e8f0] rounded-kutu border border-cizgi bg-white">
            {bendekiler.map(({ parca, donus, gec }) => (
              <li key={parca.id} className="flex items-center gap-3.5 p-4">
                <span className="flex size-16 shrink-0 items-center justify-center rounded-[10px] bg-[#e6eefd] text-mavi">
                  <Sekil sekil={parca.sekil} className="size-12" />
                </span>
                <div className="min-w-0 grow">
                  <a href={`#/parca/${parca.id}`} className="text-lg leading-tight font-semibold hover:underline">
                    {parca.ad}
                  </a>
                  <p className={gec > 0 ? 'font-semibold text-kirmizi' : 'text-gri'}>
                    {gec > 0 ? `${gec} gün gecikti` : `${kisaTarih(donus)} günü dönecek`}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`${parca.ad} geri ver`}
                  disabled={bekliyor}
                  onClick={() => geriVer(parca)}
                  className="h-11 shrink-0 cursor-pointer rounded-[10px] bg-koyu px-4 font-semibold text-white transition-colors hover:bg-lacivert"
                >
                  Geri ver
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  )
}
