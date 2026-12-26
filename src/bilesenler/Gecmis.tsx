import { useEffect, useState } from 'react'
import { gecmisiGetir, type GecmisKaydi, type Parca } from '../parcalar'
import { kisaTarih } from '../tarih'

// Bu parçayı son kullananlar
export function Gecmis({ parca }: { parca: Parca }) {
  const [kayitlar, setKayitlar] = useState<GecmisKaydi[] | null>(null)
  const [hata, setHata] = useState(false)

  // parca her yenilendiğinde (alınca, geri verince) geçmişi de yenile
  useEffect(() => {
    let kapandi = false
    gecmisiGetir(parca.id).then(
      (gelen) => {
        if (!kapandi) {
          setKayitlar(gelen)
          setHata(false)
        }
      },
      () => {
        if (!kapandi) setHata(true)
      },
    )
    return () => {
      kapandi = true
    }
  }, [parca])

  if (hata) return <p className="mt-2 text-[17px] text-gri">Geçmiş şu an gelmedi.</p>
  if (!kayitlar) return <p className="mt-2 text-[17px] text-gri">Geliyor…</p>
  if (kayitlar.length === 0) {
    return <p className="mt-2 text-[17px] text-gri">Bu parçayı daha kimse almadı.</p>
  }
  return (
    <ul className="mt-2 divide-y divide-[#e2e8f0]">
      {kayitlar.map((k) => (
        <li key={k.id} className="flex flex-wrap justify-between gap-x-3 py-3 text-[17px]">
          <span className="min-w-0 wrap-break-word">{k.kisi}</span>
          <span className="text-gri">
            {kisaTarih(k.alindi)} aldı, {k.geriVerildi ? `${kisaTarih(k.geriVerildi)} getirdi` : 'hâlâ onda'}
          </span>
        </li>
      ))}
    </ul>
  )
}
