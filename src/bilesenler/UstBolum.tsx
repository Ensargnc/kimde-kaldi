import { useContext, type ReactNode } from 'react'
import { MenuBilgisi } from '../menu'
import { supabase } from '../supabase'

type Bilgiler = {
  acik: 'parcalar' | 'setler' | 'uzerimde' | 'hoca'
  children: ReactNode
}

// Her ekranın üstündeki lacivert bölüm: simge, menü ve başlık
export function UstBolum({ acik, children }: Bilgiler) {
  const { bendeKac, geciken, hoca } = useContext(MenuBilgisi)
  const baglantilar = [
    { ad: 'Parçalar', adres: '#/', secili: acik === 'parcalar' },
    { ad: 'Setler', adres: '#/setler', secili: acik === 'setler' },
    { ad: 'Üzerimde', adres: '#/uzerimde', secili: acik === 'uzerimde', sayi: bendeKac },
    ...(hoca ? [{ ad: 'Hoca', adres: '#/hoca', secili: acik === 'hoca' }] : []),
  ]

  return (
    <header className="izgara text-white print:hidden">
      <div className="mx-auto max-w-5xl px-5">
        <nav
          aria-label="Ana menü"
          className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 py-4"
        >
          <a href="#/" className="flex items-center gap-2.5 rounded-lg text-lg font-bold">
            <img src={`${import.meta.env.BASE_URL}simge.svg`} alt="" width="36" height="36" />
            Kimde Kaldı
          </a>
          <div className="order-last flex w-full flex-wrap gap-1 sm:order-none sm:ml-auto sm:w-auto">
            {baglantilar.map((bag) => (
              <a
                key={bag.ad}
                href={bag.adres}
                aria-current={bag.secili ? 'page' : undefined}
                className={`flex h-11 items-center gap-1.5 rounded-lg px-2.5 font-semibold sm:px-3 ${
                  bag.secili ? 'bg-white/14' : 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                }`}
              >
                {bag.ad}
                {'sayi' in bag && bag.sayi ? (
                  <span
                    className={`min-w-6 rounded-full px-1.5 text-center text-[15px] tabular-nums ${
                      geciken > 0 ? 'bg-kirmizi' : 'bg-mavi'
                    }`}
                  >
                    {bag.sayi}
                    {geciken > 0 && <span className="sr-only"> parça, {geciken} tanesi gecikti</span>}
                  </span>
                ) : null}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => supabase.auth.signOut({ scope: 'local' })}
            className="h-11 cursor-pointer rounded-lg px-3 font-semibold text-[#cbd5e1] hover:bg-white/8 hover:text-white"
          >
            Çıkış yap
          </button>
        </nav>
        {children}
      </div>
    </header>
  )
}
