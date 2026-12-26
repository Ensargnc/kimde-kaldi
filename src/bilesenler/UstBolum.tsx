import type { ReactNode } from 'react'
import { supabase } from '../supabase'

type Bilgiler = {
  acik: 'parcalar' | 'uzerimde'
  bendeKac: number
  children: ReactNode
}

// Her ekranın üstündeki lacivert bölüm: simge, menü ve başlık
export function UstBolum({ acik, bendeKac, children }: Bilgiler) {
  const baglantilar = [
    { ad: 'Parçalar', adres: '#/', secili: acik === 'parcalar' },
    { ad: 'Üzerimde', adres: '#/uzerimde', secili: acik === 'uzerimde', sayi: bendeKac },
  ]

  return (
    <header className="izgara text-white">
      <div className="mx-auto max-w-5xl px-5">
        <nav
          aria-label="Ana menü"
          className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 py-4"
        >
          <a href="#/" className="flex items-center gap-2.5 rounded-lg text-lg font-bold">
            <img src={`${import.meta.env.BASE_URL}simge.svg`} alt="" width="36" height="36" />
            Kimde Kaldı
          </a>
          <div className="order-last flex w-full gap-1 sm:order-none sm:ml-auto sm:w-auto">
            {baglantilar.map((bag) => (
              <a
                key={bag.ad}
                href={bag.adres}
                aria-current={bag.secili ? 'page' : undefined}
                className={`flex h-11 items-center gap-2 rounded-lg px-3 font-semibold ${
                  bag.secili ? 'bg-white/14' : 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                }`}
              >
                {bag.ad}
                {bag.sayi ? (
                  <span className="min-w-6 rounded-full bg-mavi px-1.5 text-center text-[15px] tabular-nums">
                    {bag.sayi}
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
