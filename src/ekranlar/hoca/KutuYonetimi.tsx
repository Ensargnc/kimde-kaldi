import { useEffect, useState, type FormEvent } from 'react'
import type { Kutu, Uye } from '../../hoca'
import type { Parca } from '../../parcalar'
import { beyazKutu, maviDugme, sadeDugme, yaziKutusu } from '../../stil'
import { tarihSaat } from '../../tarih'

type Bilgiler = {
  kutular: Kutu[]
  uyeler: Uye[]
  parcalar: Parca[]
  bekliyor: boolean
  yenile: () => void
  ekle: (ad: string, parcaId: string) => Promise<string | null>
  sil: (id: number) => void
  kartEsle: (kartNo: string, kisiId: string) => void
}

export function KutuYonetimi(bilgiler: Bilgiler) {
  const { kutular, uyeler, parcalar, bekliyor, yenile, ekle, sil, kartEsle } = bilgiler
  const [anahtar, setAnahtar] = useState('')

  // Kart okutulunca burada hemen görünsün diye 5 saniyede bir bak
  useEffect(() => {
    const saat = setInterval(() => {
      if (document.visibilityState === 'visible') yenile()
    }, 5000)
    return () => clearInterval(saat)
  }, [yenile])

  async function gonder(olay: FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    const kutu = olay.currentTarget
    const form = new FormData(kutu)
    const yeni = await ekle(String(form.get('ad')).trim(), String(form.get('parca')))
    if (yeni) {
      setAnahtar(yeni)
      kutu.reset()
    }
  }

  const kartsizlar = uyeler.filter((u) => !u.kartNo)

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <section className={beyazKutu}>
        <h2 className="text-xl font-bold">Kart okuyuculu kutular</h2>
        {kutular.length === 0 && (
          <p className="mt-2 text-[17px] text-gri">
            Henüz kutu yok. Kutu ekle, verdiği anahtarı ESP32 koduna yapıştır.
          </p>
        )}
        <ul className="mt-2 divide-y divide-[#e2e8f0]">
          {kutular.map((kutu) => {
            const sahibi = uyeler.find((u) => u.kartNo === kutu.sonKart)
            return (
              <li key={kutu.id} className="py-3 text-[17px]">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 grow">
                    <p className="font-semibold wrap-break-word">{kutu.ad}</p>
                    <p className="text-gri">{parcalar.find((p) => p.id === kutu.parcaId)?.ad}</p>
                    <p className="text-gri">
                      {kutu.sonGorulme
                        ? `Son kart ${tarihSaat(kutu.sonGorulme)}${sahibi ? `, ${sahibi.ad}` : ''}`
                        : 'Daha hiç kart okutulmadı'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={bekliyor}
                    aria-label={`${kutu.ad} sil`}
                    onClick={() => {
                      if (window.confirm(`${kutu.ad} silinsin mi? Anahtarı bir daha çalışmaz.`)) sil(kutu.id)
                    }}
                    className={sadeDugme}
                  >
                    Sil
                  </button>
                </div>
                {kutu.sonKart && !sahibi && (
                  <form
                    className="mt-3 rounded-[10px] bg-[#e6eefd] p-3.5"
                    onSubmit={(olay) => {
                      olay.preventDefault()
                      kartEsle(kutu.sonKart!, String(new FormData(olay.currentTarget).get('kisi')))
                    }}
                  >
                    <label className="font-semibold">
                      Yeni kart: {kutu.sonKart}. Kimin?
                      <select name="kisi" required defaultValue="" className={yaziKutusu}>
                        <option value="" disabled>
                          Kişi seç
                        </option>
                        {kartsizlar.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.ad}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button type="submit" disabled={bekliyor} className={`${maviDugme} mt-3 w-full`}>
                      Kartı eşle
                    </button>
                  </form>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <div className="grid gap-4">
        <div aria-live="polite">
          {anahtar && (
            <section className="rounded-kutu border-2 border-mavi bg-white p-5">
              <h2 className="text-xl font-bold">Kutunun anahtarı</h2>
              <p className="mt-1 text-gri">Şimdi kopyala, bir daha gösterilmez. Kimseyle paylaşma.</p>
              <code className="mt-3 block rounded-[10px] bg-zemin p-3 text-[15px] break-all select-all">
                {anahtar}
              </code>
              <button type="button" onClick={() => setAnahtar('')} className={`${sadeDugme} mt-3`}>
                Kopyaladım, kapat
              </button>
            </section>
          )}
        </div>
        <form onSubmit={gonder} className={`${beyazKutu} grid gap-4`}>
          <h2 className="text-xl font-bold">Yeni kutu</h2>
          <label className="font-semibold">
            Kutunun adı
            <input name="ad" required maxLength={60} autoComplete="off" className={yaziKutusu} />
          </label>
          <label className="font-semibold">
            İçinde hangi parça var?
            <select name="parca" required className={yaziKutusu}>
              {parcalar
                .filter((p) => !p.arsiv)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.ad}
                  </option>
                ))}
            </select>
          </label>
          <button type="submit" disabled={bekliyor} className={maviDugme}>
            Kutuyu ekle
          </button>
        </form>
      </div>
    </div>
  )
}
