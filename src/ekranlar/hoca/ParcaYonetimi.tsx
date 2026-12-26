import { useEffect, useState, type FormEvent } from 'react'
import { Gorsel } from '../../bilesenler/Gorsel'
import { Sekil } from '../../bilesenler/Sekil'
import { cizimler } from '../../cizimler'
import { fotolar } from '../../fotolar'
import { yuklenmisMi } from '../../fotoYukle'
import type { ParcaFormu } from '../../hoca'
import { raftaKac, type Parca } from '../../parcalar'
import { beyazKutu, maviDugme, sadeDugme, yaziKutusu } from '../../stil'

type Bilgiler = {
  parcalar: Parca[]
  bekliyor: boolean
  ekle: (form: ParcaFormu, resim: File | null) => Promise<boolean>
  duzenle: (parca: Parca, form: ParcaFormu, resim: File | null) => Promise<boolean>
  arsivle: (id: string, arsiv: boolean) => void
}

export function ParcaYonetimi({ parcalar, bekliyor, ekle, duzenle, arsivle }: Bilgiler) {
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
            kaydet={async (form, resim) => {
              if (await ekle(form, resim)) kapat()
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
                  onClick={() => arsivle(parca.id, !parca.arsiv)}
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
                  kaydet={async (form, resim) => {
                    if (await duzenle(parca, form, resim)) kapat()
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
  kaydet: (form: ParcaFormu, resim: File | null) => void
  kapat: () => void
}

function Form({ parca, bekliyor, kaydet, kapat }: FormBilgileri) {
  // Şu an seçili olan: hazır fotoğraf, çizim ya da 'telefon'
  const [secili, setSecili] = useState(parca ? parca.foto || parca.sekil : fotolar[0].dosya)
  const [resim, setResim] = useState<File | null>(null)
  const [onizleme, setOnizleme] = useState('')

  // Tarayıcının açtığı geçici resim adresini işimiz bitince kapat
  useEffect(() => () => URL.revokeObjectURL(onizleme), [onizleme])

  function resimSec(dosya: File | undefined) {
    if (!dosya) return
    setResim(dosya)
    setOnizleme(URL.createObjectURL(dosya))
    setSecili('telefon')
  }

  const secenek =
    'flex w-24 cursor-pointer flex-col items-center gap-1 rounded-[10px] border-2 border-cizgi p-2 text-center text-[15px] leading-tight has-checked:border-mavi has-checked:bg-[#e6eefd] has-focus-visible:outline-3 has-focus-visible:outline-mavi'

  function gonder(olay: FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    const form = new FormData(olay.currentTarget)
    const yazi = (ad: string) => String(form.get(ad)).trim()
    // Çizimler boşluklu uzun bir yol, fotoğraf adları değil
    const cizim = cizimler.some((c) => c.sekil === secili) || secili === parca?.sekil
    const foto = cizim || secili === 'telefon' ? '' : secili
    kaydet({
      ad: yazi('ad'),
      aciklama: yazi('aciklama'),
      yer: yazi('yer'),
      toplam: Number(form.get('toplam')),
      foto,
      // Çizim seçilmediyse yedek olarak kutu çizimi kalsın
      sekil: cizim ? secili : (parca?.sekil ?? cizimler[cizimler.length - 1].sekil),
    }, secili === 'telefon' ? resim : null)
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
        <label className={`${sadeDugme} mt-1.5 inline-flex cursor-pointer items-center has-focus-visible:outline-3 has-focus-visible:outline-mavi`}>
          <input
            type="file"
            accept="image/*"
            onChange={(olay) => resimSec(olay.target.files?.[0])}
            className="sr-only"
          />
          Fotoğraf çek ya da yükle
        </label>
        <p className="mt-1.5 text-gri">Ya da hazır olanlardan seç:</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {onizleme && (
            <label className={secenek}>
              <input
                type="radio"
                name="gorsel"
                checked={secili === 'telefon'}
                onChange={() => setSecili('telefon')}
                className="sr-only"
              />
              <img src={onizleme} alt="" className="size-16 rounded-lg object-cover" />
              Senin fotoğrafın
            </label>
          )}
          {parca && yuklenmisMi(parca.foto) && (
            <label className={secenek}>
              <input
                type="radio"
                name="gorsel"
                checked={secili === parca.foto}
                onChange={() => setSecili(parca.foto)}
                className="sr-only"
              />
              <Gorsel parca={parca} className="size-16" />
              Şimdiki
            </label>
          )}
          {fotolar.map((f) => (
            <label key={f.dosya} className={secenek}>
              <input
                type="radio"
                name="gorsel"
                checked={f.dosya === secili}
                onChange={() => setSecili(f.dosya)}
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
                checked={c.sekil === secili}
                onChange={() => setSecili(c.sekil)}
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
          {bekliyor ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
        <button type="button" onClick={kapat} className={`${sadeDugme} h-12`}>
          Vazgeç
        </button>
      </div>
    </form>
  )
}
