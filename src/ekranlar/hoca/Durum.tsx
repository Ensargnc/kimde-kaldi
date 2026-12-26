import type { HocaBilgisi } from '../../hoca'
import type { Parca } from '../../parcalar'
import { beyazKutu, koyuDugme, sadeDugme } from '../../stil'
import { gecikme, kisaTarih } from '../../tarih'

type Bilgiler = {
  parcalar: Parca[]
  alinma: HocaBilgisi['alinma']
  bekliyor: boolean
  teslimAl: (oduncId: number) => void
  arizaKapat: (arizaId: number, hurda: boolean) => void
}

// Hocanın ilk gördüğü sayfa: kimde ne var, ne bozuk, en çok ne alınıyor
export function Durum({ parcalar, alinma, bekliyor, teslimAl, arizaKapat }: Bilgiler) {
  // En çok geciken en üstte
  const disarida = parcalar
    .flatMap((parca) => parca.alanlar.map((alan) => ({ ...alan, parca })))
    .sort((a, b) => a.donus.getTime() - b.donus.getTime())
  const arizalar = parcalar.flatMap((parca) => parca.arizalar.map((a) => ({ ...a, parca })))
  const cokAlinan = parcalar
    .map((parca) => ({ parca, kac: alinma[parca.id] ?? 0 }))
    .filter((p) => p.kac > 0)
    .sort((a, b) => b.kac - a.kac)
    .slice(0, 5)
  const enCok = cokAlinan[0]?.kac ?? 1

  return (
    <div className="grid gap-4 md:grid-cols-[3fr_2fr] md:items-start">
      <section className={beyazKutu}>
        <h2 className="text-xl font-bold">Kimde ne var?</h2>
        {disarida.length === 0 ? (
          <p className="mt-2 text-[17px] text-gri">Bütün parçalar rafta.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[#e2e8f0]">
            {disarida.map((d) => {
              const gec = gecikme(d.donus)
              return (
                <li key={d.id} className="flex items-center gap-3 py-3 text-[17px]">
                  <div className="min-w-0 grow">
                    <p className="font-semibold wrap-break-word">{d.kisi}</p>
                    <p className="text-gri">{d.parca.ad}</p>
                    <p className={gec > 0 ? 'font-semibold text-kirmizi' : 'text-gri'}>
                      {gec > 0 ? `${gec} gün gecikti` : `${kisaTarih(d.donus)} günü dönecek`}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={bekliyor}
                    aria-label={`${d.kisi}, ${d.parca.ad}: teslim al`}
                    onClick={() => teslimAl(d.id)}
                    className={koyuDugme}
                  >
                    Teslim al
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <div className="grid gap-4">
        <section className={beyazKutu}>
          <h2 className="text-xl font-bold">Arızalılar</h2>
          {arizalar.length === 0 ? (
            <p className="mt-2 text-[17px] text-gri">Bozuk parça yok.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[#e2e8f0]">
              {arizalar.map((a) => (
                <li key={a.id} className="py-3 text-[17px]">
                  <p className="font-semibold">{a.parca.ad}</p>
                  <p className="wrap-break-word">{a.aciklama}</p>
                  <p className="text-[15px] text-gri">
                    {a.kisi}, {kisaTarih(a.bildirildi)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={bekliyor}
                      onClick={() => arizaKapat(a.id, false)}
                      className={koyuDugme}
                    >
                      Tamir edildi
                    </button>
                    <button
                      type="button"
                      disabled={bekliyor}
                      onClick={() => {
                        if (window.confirm(`Hurdaya ayrılsın mı? ${a.parca.ad} toplamı bir azalır.`)) {
                          arizaKapat(a.id, true)
                        }
                      }}
                      className={sadeDugme}
                    >
                      Hurdaya ayır
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={beyazKutu}>
          <h2 className="text-xl font-bold">En çok alınanlar</h2>
          {cokAlinan.length === 0 ? (
            <p className="mt-2 text-[17px] text-gri">Daha hiç parça alınmadı.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {cokAlinan.map(({ parca, kac }) => (
                <li key={parca.id} className="text-[17px]">
                  <span className="flex justify-between gap-3">
                    {parca.ad}
                    <span className="text-gri tabular-nums">{kac} kere</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-1 block h-2 rounded-full bg-mavi"
                    style={{ width: `${(kac / enCok) * 100}%` }}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
