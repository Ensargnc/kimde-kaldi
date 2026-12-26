import { useCallback, useEffect, useState } from 'react'
import { useAdres } from '../adres'
import {
  geriVer,
  geriVermeyiGeriAl,
  hataYazisi,
  oduncAl,
  parcalariGetir,
  type Parca,
} from '../parcalar'
import { ParcaDetay } from './ParcaDetay'
import { ParcaListesi } from './ParcaListesi'
import { Uzerimde } from './Uzerimde'

// Giriş yaptıktan sonraki bütün ekranlar
export function Atolye({ benId }: { benId: string }) {
  const [parcalar, setParcalar] = useState<Parca[] | null>(null)
  const [hata, setHata] = useState('')
  const [bekliyor, setBekliyor] = useState(false)
  // Yanlışlıkla basılırsa geri alabilmek için son geri verilen
  const [sonVerilen, setSonVerilen] = useState<{ id: number; ad: string } | null>(null)

  const adres = useAdres()

  const yenile = useCallback(async () => {
    try {
      setParcalar(await parcalariGetir())
      setHata('')
    } catch (e) {
      setHata(hataYazisi(e))
    }
  }, [])

  // Açılınca ve siteye geri dönünce listeyi yeniden getir (başkası parça almış olabilir)
  useEffect(() => {
    const donunce = () => {
      if (document.visibilityState === 'visible') void yenile()
    }
    donunce()
    document.addEventListener('visibilitychange', donunce)
    return () => document.removeEventListener('visibilitychange', donunce)
  }, [yenile])

  // Ekran değişince sayfanın başına dön
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [adres])

  // Veritabanına yaz, sonra listeyi yeniden getir. Olduysa true döner.
  async function yap(is: () => Promise<void>) {
    if (bekliyor) return false
    setBekliyor(true)
    let sorun = ''
    try {
      await is()
    } catch (e) {
      sorun = hataYazisi(e)
    }
    await yenile()
    if (sorun) setHata(sorun)
    setBekliyor(false)
    return sorun === ''
  }

  async function ver(parca: Parca) {
    const kayit = parca.alanlar.find((alan) => alan.kisiId === benId)
    if (kayit && (await yap(() => geriVer(kayit.id)))) {
      setSonVerilen({ id: kayit.id, ad: parca.ad })
    }
  }

  async function al(parca: Parca, donus: Date) {
    if (await yap(() => oduncAl(parca.id, donus))) setSonVerilen(null)
  }

  async function geriAl() {
    if (sonVerilen && (await yap(() => geriVermeyiGeriAl(sonVerilen.id)))) setSonVerilen(null)
  }

  if (!parcalar) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center text-lg">
        <p role="status">{hata || 'Parçalar geliyor…'}</p>
        {hata && (
          <button
            type="button"
            onClick={yenile}
            className="h-12 cursor-pointer rounded-[10px] bg-mavi px-6 font-bold text-white hover:bg-mavi-koyu"
          >
            Tekrar dene
          </button>
        )}
      </div>
    )
  }

  const parca = parcalar.find((p) => adres === `#/parca/${p.id}`)
  const uzerimdeAcik = adres === '#/uzerimde'
  const bendeKac = parcalar.filter((p) => p.alanlar.some((alan) => alan.kisiId === benId)).length

  return (
    <>
      {/* Liste silinmiyor, sadece gizleniyor. Böylece aradığın kelime geri dönünce duruyor. */}
      <div hidden={parca !== undefined || uzerimdeAcik}>
        <ParcaListesi parcalar={parcalar} bendeKac={bendeKac} />
      </div>

      {parca && (
        <ParcaDetay
          key={parca.id}
          parca={parca}
          benId={benId}
          bendeKac={bendeKac}
          bekliyor={bekliyor}
          al={(donus) => al(parca, donus)}
          geriVer={() => ver(parca)}
        />
      )}

      {uzerimdeAcik && (
        <Uzerimde
          parcalar={parcalar}
          benId={benId}
          bekliyor={bekliyor}
          geriVer={ver}
          sonVerilen={sonVerilen?.ad ?? null}
          geriAl={geriAl}
        />
      )}

      <div role="alert" className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center p-5">
        {hata && (
          <p className="pointer-events-auto flex items-center gap-2 rounded-[10px] bg-kirmizi py-1.5 pr-1.5 pl-4 text-[17px] text-white">
            {hata}
            <button
              type="button"
              onClick={() => setHata('')}
              className="h-11 cursor-pointer rounded-lg px-3 font-semibold hover:bg-white/15"
            >
              Kapat
            </button>
          </p>
        )}
      </div>
    </>
  )
}
