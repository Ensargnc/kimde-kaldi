import { supabase } from './supabase'
import { gunYaz } from './tarih'

// Birinin aldığı bir parça: kim aldı, ne zaman getirecek
export type Odunc = {
  id: number
  kisiId: string
  kisi: string
  donus: Date
}

export type Parca = {
  id: string // adres çubuğunda görünen kısa adı
  ad: string
  aciklama: string
  toplam: number // atölyede toplam kaç tane var
  alanlar: Odunc[] // şu an kimlerde
  sekil: string // çizimi (SVG yolu)
}

// Raftaki sayıyı elle yazmıyoruz: toplamdan alanları çıkarınca kendisi çıkıyor.
export const raftaKac = (parca: Parca) => parca.toplam - parca.alanlar.length

// Veritabanından gelen satırın şekli
type Satir = Omit<Parca, 'alanlar'> & {
  oduncler: { id: number; kisi_id: string; donus: string; kisiler: { ad: string } }[]
}

// Bütün parçaları ve şu an kimlerde olduğunu getirir
export async function parcalariGetir(): Promise<Parca[]> {
  const { data, error } = await supabase
    .from('parcalar')
    .select('id, ad, aciklama, toplam, sekil, oduncler(id, kisi_id, donus, kisiler(ad))')
    .is('oduncler.geri_verildi', null)
    .order('sira')
  if (error) throw error

  return (data as unknown as Satir[]).map(({ oduncler, ...parca }) => ({
    ...parca,
    alanlar: oduncler.map((o) => ({
      id: o.id,
      kisiId: o.kisi_id,
      kisi: o.kisiler.ad,
      donus: new Date(`${o.donus}T00:00:00`),
    })),
  }))
}

export async function oduncAl(parcaId: string, donus: Date) {
  const { error } = await supabase
    .from('oduncler')
    .insert({ parca_id: parcaId, donus: gunYaz(donus) })
  if (error) throw error
}

export async function geriVer(oduncId: number) {
  const { error } = await supabase
    .from('oduncler')
    .update({ geri_verildi: new Date().toISOString() })
    .eq('id', oduncId)
  if (error) throw error
}

// "Geri ver"e yanlışlıkla basınca
export async function geriVermeyiGeriAl(oduncId: number) {
  const { error } = await supabase.from('oduncler').update({ geri_verildi: null }).eq('id', oduncId)
  if (error) throw error
}

// Hatayı insanın anlayacağı bir cümleye çevirir
export function hataYazisi(hata: unknown) {
  const { code, message } = hata as { code?: string; message?: string }
  if (code === 'P0001' && message) return `${message}.` // veritabanındaki kendi kuralımız
  if (code === '23505') return 'Bu parça zaten sende.'
  return 'Olmadı. İnternetini kontrol edip tekrar dene.'
}
