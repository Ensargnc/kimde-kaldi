import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useAdres } from '../adres'
import { hocaMi } from '../hoca'
import { MenuBilgisi } from '../menu'
import {
  arizaBildir,
  geriVer,
  geriVermeyiGeriAl,
  hataYazisi,
  oduncAl,
  parcalariGetir,
  setAl,
  setleriGetir,
  type Parca,
  type ProjeSeti,
} from '../parcalar'
import { gecikme } from '../tarih'
import { ParcaDetay } from './ParcaDetay'
import { ParcaListesi } from './ParcaListesi'
import { Setler } from './Setler'
import { Uzerimde } from './Uzerimde'

// Hoca ekranını yalnızca açan kişi indirir, site herkese hızlı açılsın
const Hoca = lazy(() => import('./hoca/Hoca').then((m) => ({ default: m.Hoca })))
const Etiketler = lazy(() => import('./Etiketler').then((m) => ({ default: m.Etiketler })))

// Giriş yaptıktan sonraki bütün ekranlar
export function Atolye({ benId }: { benId: string }) {
  const [parcalar, setParcalar] = useState<Parca[] | null>(null)
  const [setler, setSetler] = useState<ProjeSeti[]>([])
  const [hoca, setHoca] = useState(false)
  const [hata, setHata] = useState('')
  const [bekliyor, setBekliyor] = useState(false)
  // Yanlışlıkla basılırsa geri alabilmek için son geri verilen
  const [sonVerilen, setSonVerilen] = useState<{ id: number; ad: string } | null>(null)

  const adres = useAdres()

  const yenile = useCallback(async () => {
    try {
      const [gelenParcalar, gelenSetler, gelenHoca] = await Promise.all([
        parcalariGetir(),
        setleriGetir(),
        hocaMi(benId),
      ])
      setParcalar(gelenParcalar)
      setSetler(gelenSetler)
      setHoca(gelenHoca)
      setHata('')
    } catch (e) {
      setHata(hataYazisi(e))
    }
  }, [benId])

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
  const setlerAcik = adres === '#/setler'
  const hocaAcik = hoca && adres.startsWith('#/hoca')
  const etiketlerAcik = hoca && adres === '#/etiketler'
  const baskaEkran = parca || uzerimdeAcik || setlerAcik || hocaAcik || etiketlerAcik
  const verilenler = parcalar.filter((p) => !p.arsiv)
  const bendekiler = parcalar.flatMap((p) => p.alanlar.filter((alan) => alan.kisiId === benId))
  const geciken = bendekiler.filter((alan) => gecikme(alan.donus) > 0).length

  return (
    <MenuBilgisi value={{ bendeKac: bendekiler.length, geciken, hoca }}>
      {/* Liste silinmiyor, sadece gizleniyor. Böylece aradığın kelime geri dönünce duruyor. */}
      <div hidden={Boolean(baskaEkran)}>
        <ParcaListesi parcalar={verilenler} />
      </div>

      {parca && (
        <ParcaDetay
          key={parca.id}
          parca={parca}
          benId={benId}
          bekliyor={bekliyor}
          al={(donus) => al(parca, donus)}
          geriVer={() => ver(parca)}
          arizaBildir={(aciklama) => yap(() => arizaBildir(parca.id, aciklama))}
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

      {setlerAcik && (
        <Setler
          setler={setler}
          parcalar={parcalar}
          benId={benId}
          bekliyor={bekliyor}
          al={async (set, donus) => {
            if (await yap(() => setAl(set.id, donus))) window.location.hash = '#/uzerimde'
          }}
        />
      )}

      <Suspense fallback={<p className="p-10 text-center text-lg">Geliyor…</p>}>
        {hocaAcik && (
          <Hoca
            adres={adres}
            parcalar={parcalar}
            setler={setler}
            benId={benId}
            bekliyor={bekliyor}
            yap={yap}
          />
        )}
        {etiketlerAcik && <Etiketler parcalar={verilenler} />}
      </Suspense>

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
    </MenuBilgisi>
  )
}
