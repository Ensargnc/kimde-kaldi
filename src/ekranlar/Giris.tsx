import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'

// Supabase'in hata kodlarının Türkçesi
const hatalar: Record<string, string> = {
  invalid_credentials: 'E-posta ya da şifre yanlış.',
  email_not_confirmed: 'Önce e-postana gelen linke basman gerekiyor.',
  user_already_exists: 'Bu e-posta zaten kayıtlı. Giriş yapmayı dene.',
  weak_password: 'Bu şifre çok kolay, daha uzun bir şifre seç.',
  email_address_invalid: 'Bu e-posta adresi kabul edilmedi, başka bir adres dene.',
  email_address_not_authorized: 'Şu an bu adrese onay e-postası gönderemiyoruz.',
  over_email_send_rate_limit: 'Çok fazla e-posta gönderildi. Bir saat sonra tekrar dene.',
  over_request_rate_limit: 'Çok fazla deneme oldu. Biraz bekleyip tekrar dene.',
}

const kutu =
  'mt-1.5 h-12 w-full rounded-[10px] border border-[#7c8aa0] bg-white px-4 text-[17px] placeholder:text-gri'

export function Giris() {
  const [uyeOluyor, setUyeOluyor] = useState(false)
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState('')
  const [onayAdresi, setOnayAdresi] = useState('')

  async function gonder(olay: FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    const form = new FormData(olay.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))

    setHata('')
    setBekliyor(true)
    const { data, error } = uyeOluyor
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { ad: String(form.get('ad')).trim() },
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
      : await supabase.auth.signInWithPassword({ email, password })
    setBekliyor(false)

    if (error) {
      setHata(hatalar[error.code ?? ''] ?? 'Olmadı. İnternetini kontrol edip tekrar dene.')
    } else if (uyeOluyor && data.user?.identities?.length === 0) {
      setHata(hatalar.user_already_exists)
    } else if (!data.session) {
      setOnayAdresi(email)
    }
    // Oturum açıldıysa App.tsx bunu kendisi fark edip parçaları gösteriyor
  }

  function degistir() {
    setUyeOluyor(!uyeOluyor)
    setHata('')
  }

  return (
    <div className="izgara flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="grid w-full max-w-4xl items-center gap-8 md:grid-cols-2 md:gap-14">
        <div className="text-white">
          <img src={`${import.meta.env.BASE_URL}simge.svg`} alt="" width="64" height="64" />
          <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">Kimde Kaldı</h1>
          <p className="mt-2 max-w-xs text-xl text-[#cbd5e1]">
            Atölyedeki hangi parça kimde, ne zaman dönecek?
          </p>
        </div>

        <main className="rounded-kutu bg-white p-6 sm:p-8">
          {onayAdresi ? (
            <div role="status">
              <h2 className="text-2xl font-bold">E-postana bak</h2>
              <p className="mt-2 text-[17px] wrap-break-word text-gri">
                {onayAdresi} adresine bir link gönderdik. Linke bastıktan sonra buradan giriş yap.
                Gelmediyse spam klasörüne de bak.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOnayAdresi('')
                  setUyeOluyor(false)
                }}
                className="mt-6 h-13 w-full cursor-pointer rounded-[10px] bg-mavi text-lg font-bold text-white hover:bg-mavi-koyu"
              >
                Giriş yap
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold">{uyeOluyor ? 'Üye ol' : 'Giriş yap'}</h2>
              <form onSubmit={gonder} className="mt-5 flex flex-col gap-4">
                {uyeOluyor && (
                  <label className="font-semibold">
                    Adın
                    <input name="ad" required maxLength={60} autoComplete="name" className={kutu} />
                    <span className="mt-1.5 block text-[15px] font-normal text-gri">
                      Parça aldığında diğer üyeler bu adı görecek.
                    </span>
                  </label>
                )}
                <label className="font-semibold">
                  E-posta
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    spellCheck={false}
                    className={kutu}
                  />
                </label>
                <label className="font-semibold">
                  Şifre
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={uyeOluyor ? 8 : undefined}
                    autoComplete={uyeOluyor ? 'new-password' : 'current-password'}
                    className={kutu}
                  />
                  {uyeOluyor && (
                    <span className="mt-1.5 block text-[15px] font-normal text-gri">
                      En az 8 karakter. Başka yerde kullandığın bir şifreyi yazma.
                    </span>
                  )}
                </label>

                <p role="alert" className="font-semibold text-kirmizi empty:hidden">
                  {hata}
                </p>

                <button
                  type="submit"
                  disabled={bekliyor}
                  className="h-13 cursor-pointer rounded-[10px] bg-mavi text-lg font-bold text-white transition-colors hover:bg-mavi-koyu disabled:cursor-wait"
                >
                  {bekliyor ? 'Bekle…' : uyeOluyor ? 'Üye ol' : 'Giriş yap'}
                </button>
              </form>
              <p className="mt-4 text-center text-gri">
                {uyeOluyor ? 'Hesabın var mı?' : 'Hesabın yok mu?'}{' '}
                <button
                  type="button"
                  onClick={degistir}
                  className="h-11 cursor-pointer rounded-lg px-1 font-semibold text-mavi-koyu underline"
                >
                  {uyeOluyor ? 'Giriş yap' : 'Üye ol'}
                </button>
              </p>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
