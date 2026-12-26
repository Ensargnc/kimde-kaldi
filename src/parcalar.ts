import { FotoHatasi } from './fotoYukle'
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
  yer: string // atölyede nerede duruyor
  toplam: number // atölyede toplam kaç tane var
  arsiv: boolean // true ise artık ödünç verilmiyor
  alanlar: Odunc[] // şu an kimlerde
  arizalar: Ariza[] // bozuk olup tamir bekleyenler
  foto: string // fotoğraf dosyasının adı, yoksa boş
  sekil: string // fotoğrafı yoksa çizimi (SVG yolu)
}

export type Ariza = { id: number; aciklama: string; bildirildi: Date; kisi: string }

// Raftaki sayıyı elle yazmıyoruz: toplamdan alınanları ve bozukları çıkarıyoruz.
export const raftaKac = (parca: Parca) =>
  parca.toplam - parca.alanlar.length - parca.arizalar.length

// Veritabanından gelen satırın şekli
type Satir = Omit<Parca, 'alanlar' | 'arizalar'> & {
  arizalar: { id: number; aciklama: string; bildirildi: string; kisiler: { ad: string } | null }[]
  oduncler: { id: number; kisi_id: string; donus: string; kisiler: { ad: string } }[]
}

// Bütün parçaları ve şu an kimlerde olduğunu getirir
export async function parcalariGetir(): Promise<Parca[]> {
  const { data, error } = await supabase
    .from('parcalar')
    .select(
      `id, ad, aciklama, yer, toplam, arsiv, foto, sekil,
      oduncler(id, kisi_id, donus, kisiler(ad)),
      arizalar(id, aciklama, bildirildi, kisiler(ad))`,
    )
    .is('oduncler.geri_verildi', null)
    .is('arizalar.kapandi', null)
    .order('sira')
    .order('ad')
  if (error) throw error

  return (data as unknown as Satir[]).map(({ oduncler, arizalar, ...parca }) => ({
    ...parca,
    arizalar: arizalar.map((a) => ({
      id: a.id,
      aciklama: a.aciklama,
      bildirildi: new Date(a.bildirildi),
      kisi: a.kisiler?.ad ?? 'Bilinmiyor',
    })),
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

// Bir parçayı şimdiye kadar kimler almış? En yenisi üstte, en fazla 10 kayıt
export type GecmisKaydi = { id: number; kisi: string; alindi: Date; geriVerildi: Date | null }

export async function gecmisiGetir(parcaId: string): Promise<GecmisKaydi[]> {
  const { data, error } = await supabase
    .from('oduncler')
    .select('id, alindi, geri_verildi, kisiler(ad)')
    .eq('parca_id', parcaId)
    .order('alindi', { ascending: false })
    .limit(10)
  if (error) throw error
  type Kayit = { id: number; alindi: string; geri_verildi: string | null; kisiler: { ad: string } }
  return (data as unknown as Kayit[]).map((k) => ({
    id: k.id,
    kisi: k.kisiler.ad,
    alindi: new Date(k.alindi),
    geriVerildi: k.geri_verildi ? new Date(k.geri_verildi) : null,
  }))
}

// Parça bendeyse aynı anda rafa da dönmüş sayılır
export async function arizaBildir(parcaId: string, aciklama: string) {
  const { error } = await supabase.rpc('ariza_bildir', { p_parca: parcaId, p_aciklama: aciklama })
  if (error) throw error
}

// Proje setleri: bir projeye gereken parçaların listesi
export type ProjeSeti = { id: number; ad: string; aciklama: string; parcaIdleri: string[] }

export async function setleriGetir(): Promise<ProjeSeti[]> {
  const { data, error } = await supabase
    .from('setler')
    .select('id, ad, aciklama, set_parcalari(parca_id)')
    .order('id')
  if (error) throw error
  return data.map(({ set_parcalari, ...set }) => ({
    ...set,
    parcaIdleri: set_parcalari.map((p) => p.parca_id as string),
  }))
}

export async function setAl(setId: number, donus: Date) {
  const { error } = await supabase.rpc('set_al', { p_set: setId, p_donus: gunYaz(donus) })
  if (error) throw error
}

// Hatayı insanın anlayacağı bir cümleye çevirir
export function hataYazisi(hata: unknown) {
  if (hata instanceof FotoHatasi) return hata.message
  const { code, message } = hata as { code?: string; message?: string }
  if (code === 'P0001' && message) return `${message}.` // veritabanındaki kendi kuralımız
  if (code === '23505') {
    if (message?.includes('oduncler_tek_acik')) return 'Bu parça zaten sende.'
    if (message?.includes('kartlar')) return 'Bu kart ya da bu kişi zaten eşleşmiş.'
    return 'Bu adla bir kayıt zaten var.'
  }
  if (code === '23503') return 'Bu, başka bir yerde kullanıldığı için silinemiyor.'
  if (code === '23514') return 'Yazdıklarını kontrol et, bir yer boş ya da çok uzun.'
  return 'Olmadı. İnternetini kontrol edip tekrar dene.'
}
