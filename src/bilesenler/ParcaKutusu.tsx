import { raftaKac, type Parca } from '../parcalar'
import { Gorsel } from './Gorsel'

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
          className={`flex h-36 items-center justify-center rounded-[10px] p-3 ${
            bitti ? 'bg-zemin text-[#64748b]' : 'bg-[#e6eefd] text-mavi'
          }`}
        >
          <Gorsel parca={parca} bitti={bitti} className="h-28 w-full" />
        </span>
        <span className="px-1 pb-1">
          <span className="block text-[17px] leading-tight font-semibold">{parca.ad}</span>
          <span className="block text-[15px] text-gri tabular-nums">
            {bitti ? 'Rafta yok' : `${parca.toplam} taneden ${rafta} rafta`}
          </span>
        </span>
      </a>
    </li>
  )
}
