import { useSyncExternalStore } from 'react'

// Hangi ekranda olduğumuzu adres çubuğundan okuyoruz (#/uzerimde gibi).
// Böylece telefonun ve tarayıcının geri tuşu da çalışıyor.
function dinle(haberVer: () => void) {
  window.addEventListener('hashchange', haberVer)
  return () => window.removeEventListener('hashchange', haberVer)
}

export const useAdres = () => useSyncExternalStore(dinle, () => window.location.hash)
