import { fotoSil, fotoYukle } from './fotoYukle'
import type { Parca } from './parcalar'
import { supabase } from './supabase'

// Yalnızca hocanın yapabildiği işler. Yetkiyi site değil, veritabanı denetliyor.

export type Uye = { id: string; ad: string; rol: 'ogrenci' | 'hoca'; kartNo: string | null }
export type Kutu = {
  id: number
  ad: string
  parcaId: string
  sonGorulme: Date | null
  sonKart: string | null
}
export type HocaBilgisi = { uyeler: Uye[]; kutular: Kutu[]; alinma: Record<string, number> }

export async function hocaMi(benId: string) {
  const { data, error } = await supabase.from('kisiler').select('rol').eq('id', benId).single()
  if (error) throw error
  return data.rol === 'hoca'
}

export async function hocaBilgisiGetir(): Promise<HocaBilgisi> {
  // Dördünü aynı anda istiyoruz, sırayla beklemiyoruz
  const [kisiler, kartlar, kutular, sayilar] = await Promise.all([
    supabase.from('kisiler').select('id, ad, rol').order('ad'),
    supabase.from('kartlar').select('kart_no, kisi_id'),
    supabase.from('kutular').select('id, ad, parca_id, son_gorulme, son_kart').order('id'),
    supabase.from('alinma_sayilari').select('parca_id, kac'),
  ])
  if (kisiler.error) throw kisiler.error
  if (kartlar.error) throw kartlar.error
  if (kutular.error) throw kutular.error
  if (sayilar.error) throw sayilar.error

  const kartBul = new Map(kartlar.data.map((k) => [k.kisi_id, k.kart_no]))
  return {
    uyeler: kisiler.data.map((k) => ({ ...k, kartNo: kartBul.get(k.id) ?? null })),
    kutular: kutular.data.map((k) => ({
      id: k.id,
      ad: k.ad,
      parcaId: k.parca_id,
      sonGorulme: k.son_gorulme ? new Date(k.son_gorulme) : null,
      sonKart: k.son_kart,
    })),
    alinma: Object.fromEntries(sayilar.data.map((s) => [s.parca_id, s.kac])),
  }
}

// "Çizgi Sensörü" -> "cizgi-sensoru"
export const kisaAd = (ad: string) =>
  ad
    .toLocaleLowerCase('tr')
    .replaceAll('ı', 'i')
    .normalize('NFD') // ş -> s + işaret
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export type ParcaFormu = Pick<Parca, 'ad' | 'aciklama' | 'yer' | 'toplam' | 'foto' | 'sekil'>

// Telefondan fotoğraf seçildiyse önce onu yükler, sonra işi yapar.
// İş olmazsa yüklediği fotoğrafı geri siler, boşuna yer kaplamasın.
async function fotoyla<Form extends { foto?: string }>(
  form: Form,
  resim: File | null,
  is: (form: Form) => PromiseLike<{ error: unknown }>,
) {
  if (!resim) {
    const { error } = await is(form)
    if (error) throw error
    return
  }
  const foto = await fotoYukle(resim)
  const { error } = await is({ ...form, foto })
  if (error) {
    await fotoSil(foto)
    throw error
  }
}

export const parcaEkle = (form: ParcaFormu, sira: number, resim: File | null) =>
  fotoyla(form, resim, (hazir) =>
    supabase.from('parcalar').insert({ id: kisaAd(form.ad), sira, ...hazir }),
  )

export async function parcaDuzenle(parca: Parca, form: ParcaFormu, resim: File | null) {
  await fotoyla(form, resim, (hazir) => supabase.from('parcalar').update(hazir).eq('id', parca.id))
  if (resim || form.foto !== parca.foto) await fotoSil(parca.foto)
}

export async function parcaArsivle(id: string, arsiv: boolean) {
  const { error } = await supabase.from('parcalar').update({ arsiv }).eq('id', id)
  if (error) throw error
}

export async function arizaKapat(id: number, hurda: boolean) {
  const { error } = await supabase.rpc('ariza_kapat', { p_id: id, p_hurda: hurda })
  if (error) throw error
}

export async function setEkle(ad: string, aciklama: string, parcalar: string[]) {
  const { error } = await supabase.rpc('set_ekle', {
    p_ad: ad,
    p_aciklama: aciklama,
    p_parcalar: parcalar,
  })
  if (error) throw error
}

export async function setSil(id: number) {
  const { error } = await supabase.from('setler').delete().eq('id', id)
  if (error) throw error
}

export async function rolVer(id: string, rol: Uye['rol']) {
  const { error } = await supabase.from('kisiler').update({ rol }).eq('id', id)
  if (error) throw error
}

export async function kartEsle(kartNo: string, kisiId: string) {
  const { error } = await supabase.from('kartlar').insert({ kart_no: kartNo, kisi_id: kisiId })
  if (error) throw error
}

export async function kartSil(kartNo: string) {
  const { error } = await supabase.from('kartlar').delete().eq('kart_no', kartNo)
  if (error) throw error
}

// Kutunun anahtarını döndürür. Bir daha gösterilemez, çünkü veritabanında özeti duruyor.
export async function kutuEkle(ad: string, parcaId: string): Promise<string> {
  const { data, error } = await supabase.rpc('kutu_ekle', { p_ad: ad, p_parca: parcaId })
  if (error) throw error
  return data
}

export async function kutuSil(id: number) {
  const { error } = await supabase.from('kutular').delete().eq('id', id)
  if (error) throw error
}
