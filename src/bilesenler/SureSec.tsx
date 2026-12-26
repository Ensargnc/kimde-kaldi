import { gunSonra, kisaTarih } from '../tarih'

const sureler = [
  { ad: '3 gün', gun: 3 },
  { ad: '1 hafta', gun: 7 },
  { ad: '2 hafta', gun: 14 },
]

// "Ne zaman getireceksin?" sorusunun üç düğmesi
export function SureSec({ gun, sec }: { gun: number; sec: (gun: number) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {sureler.map((sure) => (
        <button
          key={sure.gun}
          type="button"
          aria-pressed={sure.gun === gun}
          onClick={() => sec(sure.gun)}
          className={`h-16 cursor-pointer rounded-[10px] border-2 leading-snug transition-colors ${
            sure.gun === gun ? 'border-mavi bg-[#e6eefd]' : 'border-cizgi bg-white hover:border-mavi'
          }`}
        >
          <span className="block font-semibold">{sure.ad}</span>
          <span className="block text-[15px] text-gri">{kisaTarih(gunSonra(sure.gun))}</span>
        </button>
      ))}
    </div>
  )
}
