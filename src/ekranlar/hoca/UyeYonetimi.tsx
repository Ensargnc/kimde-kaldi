import type { Uye } from '../../hoca'
import type { Parca } from '../../parcalar'
import { sadeDugme } from '../../stil'

type Bilgiler = {
  uyeler: Uye[]
  parcalar: Parca[]
  benId: string
  bekliyor: boolean
  rolVer: (id: string, rol: Uye['rol']) => void
  kartSil: (kartNo: string) => void
}

export function UyeYonetimi({ uyeler, parcalar, benId, bekliyor, rolVer, kartSil }: Bilgiler) {
  const alanlar = parcalar.flatMap((p) => p.alanlar)

  return (
    <ul className="divide-y divide-[#e2e8f0] rounded-kutu border border-cizgi bg-white">
      {uyeler.map((uye) => {
        const kac = alanlar.filter((alan) => alan.kisiId === uye.id).length
        const yeniRol = uye.rol === 'hoca' ? 'ogrenci' : 'hoca'
        return (
          <li key={uye.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4 text-[17px]">
            <div className="min-w-0 grow basis-48">
              <p className="font-semibold wrap-break-word">
                {uye.ad}
                {uye.id === benId && ' (sen)'}
              </p>
              <p className="text-gri">
                {uye.rol === 'hoca' ? 'Hoca' : 'Öğrenci'}, üzerinde {kac} parça
                {uye.kartNo ? `, kartı ${uye.kartNo}` : ''}
              </p>
            </div>
            {uye.kartNo && (
              <button
                type="button"
                disabled={bekliyor}
                onClick={() => {
                  if (window.confirm(`${uye.ad} adlı kişinin kartı silinsin mi?`)) kartSil(uye.kartNo!)
                }}
                className={sadeDugme}
              >
                Kartını sil
              </button>
            )}
            {uye.id !== benId && (
              <button
                type="button"
                disabled={bekliyor}
                onClick={() => {
                  const soru =
                    yeniRol === 'hoca'
                      ? `${uye.ad} hoca olsun mu? Her şeyi düzenleyebilir.`
                      : `${uye.ad} artık öğrenci olsun mu?`
                  if (window.confirm(soru)) rolVer(uye.id, yeniRol)
                }}
                className={sadeDugme}
              >
                {yeniRol === 'hoca' ? 'Hoca yap' : 'Öğrenci yap'}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
