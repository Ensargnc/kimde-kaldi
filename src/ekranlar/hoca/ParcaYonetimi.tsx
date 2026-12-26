import { useState, type FormEvent } from 'react'
import { Gorsel } from '../../bilesenler/Gorsel'
import { Sekil } from '../../bilesenler/Sekil'
import { cizimler } from '../../cizimler'
import { fotolar } from '../../fotolar'
import type { ParcaFormu } from '../../hoca'
import { raftaKac, type Parca } from '../../parcalar'
import { beyazKutu, maviDugme, sadeDugme, yaziKutusu } from '../../stil'

type Bilgiler = {
  parcalar: Parca[]
  bekliyor: boolean
  ekle: (form: ParcaFormu) => Promise<boolean>
  duzenle: (id: string, form: Partial<ParcaFormu> & { arsiv?: boolean }) => Promise<boolean>
}

export function ParcaYonetimi({ parcalar, bekliyor, ekle, duzenle }: Bilgiler) {
  // Hangi formun açık olduğu: 'yeni', bir parçanın id'si ya da hiçbiri
  const [acik, setAcik] = useState('')
  const kapat = () => setAcik('')

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setAcik('yeni')} className={maviDugme}>
          Yeni parça ekle
        </button>
        <a href="#/etiketler" className={`${sadeDugme} flex h-12 items-center`}>
          QR etiketleri yazdır
        </a>
      </div>

      {acik === 'yeni' && (
        <div className={`${beyazKutu} mt-4`}>
          <h2 className="mb-4 text-xl font-bold">Yeni parça</h2>
          <Form
            bekliyor={bekliyor}
            kapat={kapat}
            kaydet={async (form) => {
              if (await ekle(form)) kapat()
            }}
          />
        </div>
      )}

      <ul className="mt-4 divide-y divide-[#e2e8f0] rounded-kutu border border-cizgi bg-white">
        {parcalar.map((parca) => (
          <li key={parca.id} className="p-4">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-[10px] bg-[#e6eefd] text-mavi">
                <Gorsel parca={parca} className="size-12" />
              </span>
              <div className="min-w-0 grow basis-40">
                <p className="text-lg leading-tight font-semibold">{parca.ad}</p>
                <p className="text-gri">
                  {parca.arsiv
                    ? 'Listeden kaldırıldı'
                    : `${parca.toplam} taneden ${raftaKac(parca)} rafta${parca.yer ? `, ${parca.yer}` : ''}`}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-expanded={acik === parca.id}
                  aria-label={`${parca.ad} düzenle`}
                  onClick={() => setAcik(acik === parca.id ? '' : parca.id)}
                  className={sadeDugme}
                >
                  Düzenle
                </button>
                <button
                  type="button"
                  disabled={bekliyor}
                  aria-label={`${parca.ad} ${parca.arsiv ? 'geri getir' : 'kaldır'}`}
                  onClick={() => duzenle(parca.id, { arsiv: !parca.arsiv })}
                  className={sadeDugme}
                >
                  {parca.arsiv ? 'Geri getir' : 'Kaldır'}
                </button>
              </div>
            </div>
            {acik === parca.id && (
              <div className="mt-4 border-t border-[#e2e8f0] pt-4">
                <Form
                  parca={parca}
                  bekliyor={bekliyor}
                  kapat={kapat}
                  kaydet={async (form) => {
                    if (await duzenle(parca.id, form)) kapat()
                  }}
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

type FormBilgileri = {
  parca?: Parca // varsa düzenliyoruz, yoksa yeni ekliyoruz
  bekliyor: boolean
  kaydet: (form: ParcaFormu) => void
  kapat: () => void
}

function Form({ parca, bekliyor, kaydet, kapat }: FormBilgileri) {
  const secili = parca ? parca.foto || parca.sekil : fotolar[0].dosya
  const secenek =
    'flex w-24 cursor-pointer flex-col items-center gap-1 rounded-[10px] border-2 border-cizgi p-2 text-center text-[15px] leading-tight has-checked:border-mavi has-checked:bg-[#e6eefd] has-focus-visible:outline-3 has-focus-visible:outline-mavi'

  function gonder(olay: FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    const form = new FormData(olay.currentTarget)
    const yazi = (ad: string) => String(form.get(ad)).trim()
    const gorsel = yazi('gorsel')
    const foto = fotolar.some((f) => f.dosya === gorsel) ? gorsel : ''
    kaydet({
      ad: yazi('ad'),
      aciklama: yazi('aciklama'),
      yer: yazi('yer'),
      toplam: Number(form.get('toplam')),
      foto,
      // Çizim seçilmediyse yedek olarak kutu çizimi kalsın
      sekil: foto ? (parca?.sekil ?? cizimler[cizimler.length - 1].sekil) : gorsel,
    })
  }

  return (
    <form onSubmit={gonder} className="grid gap-4 sm:grid-cols-2">
      <label className="font-semibold">
        Adı
        {/* En az bir harf ya da rakam olsun, adresini bundan yapıyoruz */}
        <input
          name="ad"
          required
          maxLength={60}
          pattern=".*[A-Za-zÇĞİÖŞÜçğıöşü0-9].*"
          title="En az bir harf yaz"
          autoComplete="off"
          defaultValue={parca?.ad}
          className={yaziKutusu}
        />
      </label>
      <label className="font-semibold">
        Kaç tane var?
        <input
          name="toplam"
          type="number"
          inputMode="numeric"
          required
          min={0}
          max={999}
          defaultValue={parca?.toplam ?? 1}
          className={yaziKutusu}
        />
      </label>
      <label className="font-semibold">
        Açıklama
        <input
          name="aciklama"
          maxLength={120}
          autoComplete="off"
          placeholder="Modeli ya da ne işe yaradığı…"
          defaultValue={parca?.aciklama}
          className={yaziKutusu}
        />
      </label>
      <label className="font-semibold">
        Yeri
        <input
          name="yer"
          maxLength={60}
          autoComplete="off"
          placeholder="Raf 2, mavi kutu…"
          defaultValue={parca?.yer}
          className={yaziKutusu}
        />
      </label>
      <fieldset className="min-w-0 sm:col-span-2">
        <legend className="font-semibold">Fotoğrafı</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {fotolar.map((f) => (
            <label key={f.dosya} className={secenek}>
              <input
                type="radio"
                name="gorsel"
                value={f.dosya}
                defaultChecked={f.dosya === secili}
                className="sr-only"
              />
              <Gorsel parca={{ foto: f.dosya, sekil: '' }} className="size-16" />
              {f.ad}
            </label>
          ))}
        </div>
        <p className="mt-4 font-semibold">Uygun fotoğraf yoksa bir çizim seç</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {cizimler.map((c) => (
            <label key={c.ad} className={secenek}>
              <input
                type="radio"
                name="gorsel"
                value={c.sekil}
                defaultChecked={c.sekil === secili}
                className="sr-only"
              />
              <Sekil sekil={c.sekil} className="size-10 text-mavi" />
              {c.ad}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={bekliyor} className={maviDugme}>
          Kaydet
        </button>
        <button type="button" onClick={kapat} className={`${sadeDugme} h-12`}>
          Vazgeç
        </button>
      </div>
    </form>
  )
}
