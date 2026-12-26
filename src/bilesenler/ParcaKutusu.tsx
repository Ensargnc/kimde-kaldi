import { raftaKac, type Parca } from '../parcalar'
import { Sekil } from './Sekil'

// Tek bir parçanın kutusu. Bir kere yazdık, her parça için aynısı kullanılıyor.
export function ParcaKutusu({ parca }: { parca: Parca }) {
  const rafta = raftaKac(parca)
  const bitti = rafta === 0

  return (
    <li>
      <a
        href={`#/parca/${parca.id}`}
        className="flex h-full flex-col gap-3 rounded-kutu border border-cizgi bg-white p-3 transition-colors hover:border-mavi"
      >
        <span
          className={`flex h-28 items-center justify-center rounded-[10px] ${
            bitti ? 'bg-zemin text-[#64748b]' : 'bg-[#e6eefd] text-mavi'
          }`}
        >
          <Sekil sekil={parca.sekil} bitti={bitti} className="size-20" />
        </span>
        <span className="px-1 pb-1">
          <span className="block text-[17px] leading-tight font-semibold">{parca.ad}</span>
          <span className="block text-[15px] text-gri tabular-nums">
            {bitti ? 'Hepsi dışarıda' : `${parca.toplam} taneden ${rafta} rafta`}
          </span>
        </span>
      </a>
    </li>
  )
}
