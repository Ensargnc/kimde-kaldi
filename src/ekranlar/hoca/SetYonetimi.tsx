import type { FormEvent } from 'react'
import type { Parca, ProjeSeti } from '../../parcalar'
import { beyazKutu, maviDugme, sadeDugme, yaziKutusu } from '../../stil'

type Bilgiler = {
  setler: ProjeSeti[]
  parcalar: Parca[]
  bekliyor: boolean
  ekle: (ad: string, aciklama: string, parcalar: string[]) => Promise<boolean>
  sil: (id: number) => void
}

export function SetYonetimi({ setler, parcalar, bekliyor, ekle, sil }: Bilgiler) {
  async function gonder(olay: FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    const kutu = olay.currentTarget
    const form = new FormData(kutu)
    const oldu = await ekle(
      String(form.get('ad')).trim(),
      String(form.get('aciklama')).trim(),
      form.getAll('parca').map(String),
    )
    if (oldu) kutu.reset()
  }

  const adBul = (id: string) => parcalar.find((p) => p.id === id)?.ad

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <form onSubmit={gonder} className={`${beyazKutu} grid gap-4`}>
        <h2 className="text-xl font-bold">Yeni set</h2>
        <label className="font-semibold">
          Projenin adı
          <input name="ad" required maxLength={60} autoComplete="off" className={yaziKutusu} />
        </label>
        <label className="font-semibold">
          Açıklama
          <input name="aciklama" maxLength={200} autoComplete="off" className={yaziKutusu} />
        </label>
        <fieldset>
          <legend className="font-semibold">Gereken parçalar</legend>
          <div className="mt-1 grid sm:grid-cols-2">
            {parcalar
              .filter((p) => !p.arsiv)
              .map((p) => (
                <label key={p.id} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[17px]">
                  <input type="checkbox" name="parca" value={p.id} className="size-5 shrink-0 accent-mavi" />
                  {p.ad}
                </label>
              ))}
          </div>
        </fieldset>
        <button type="submit" disabled={bekliyor} className={maviDugme}>
          Seti ekle
        </button>
      </form>

      <section className={beyazKutu}>
        <h2 className="text-xl font-bold">Setler</h2>
        {setler.length === 0 && <p className="mt-2 text-[17px] text-gri">Henüz set yok.</p>}
        <ul className="mt-2 divide-y divide-[#e2e8f0]">
          {setler.map((set) => (
            <li key={set.id} className="flex items-start gap-3 py-3 text-[17px]">
              <div className="min-w-0 grow">
                <p className="font-semibold wrap-break-word">{set.ad}</p>
                <p className="text-gri">{set.parcaIdleri.map(adBul).join(', ')}</p>
              </div>
              <button
                type="button"
                disabled={bekliyor}
                aria-label={`${set.ad} setini sil`}
                onClick={() => {
                  if (window.confirm(`${set.ad} seti silinsin mi? Parçalar silinmez.`)) sil(set.id)
                }}
                className={sadeDugme}
              >
                Sil
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
