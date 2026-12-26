import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { Atolye } from './ekranlar/Atolye'
import { Giris } from './ekranlar/Giris'
import { supabase } from './supabase'

export default function App() {
  // undefined: henüz bilmiyoruz, null: giriş yapılmamış
  const [oturum, setOturum] = useState<Session | null | undefined>(undefined)

  // Giriş ve çıkış olunca Supabase haber veriyor
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_olay, yeni) => setOturum(yeni))
    return () => data.subscription.unsubscribe()
  }, [])

  if (oturum === undefined) return null
  if (oturum === null) return <Giris />
  return <Atolye key={oturum.user.id} benId={oturum.user.id} />
}
