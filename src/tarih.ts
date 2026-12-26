// Tarihle ilgili küçük yardımcılar

function bugun() {
  const gun = new Date()
  gun.setHours(0, 0, 0, 0)
  return gun
}

// Bugünden şu kadar gün sonrası. Eksi verirsek geçmişe gider.
export function gunSonra(gun: number) {
  const tarih = bugun()
  tarih.setDate(tarih.getDate() + gun)
  return tarih
}

// "2 Ocak" gibi yazar
export const kisaTarih = (tarih: Date) =>
  tarih.toLocaleDateString('tr', { day: 'numeric', month: 'long' })

// "27 Aralık 00:45" gibi yazar
export const tarihSaat = (tarih: Date) =>
  tarih.toLocaleString('tr', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

// Kaç gün gecikti? Gecikmediyse 0
export function gecikme(tarih: Date) {
  const birGun = 24 * 60 * 60 * 1000
  return Math.max(0, Math.round((bugun().getTime() - tarih.getTime()) / birGun))
}

// Veritabanının istediği yazım: 2027-01-03
export const gunYaz = (tarih: Date) => tarih.toLocaleDateString('sv')
