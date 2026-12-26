import { supabase } from './supabase'

const depo = supabase.storage.from('parca-fotograflari')

// Yüklenen fotoğrafların adı "y-" ile başlar, sitede hazır gelenlerinki başlamaz
export const yuklenmisMi = (foto: string) => foto.startsWith('y-')
export const yuklenenAdres = (foto: string) => depo.getPublicUrl(foto).data.publicUrl

// Telefon fotoğrafı çok büyük olur. Uzun kenarını 700 piksele indiriyoruz.
// Yeniden çizdiğimiz için fotoğrafın içindeki konum bilgisi de silinmiş oluyor.
async function kucult(dosya: File): Promise<Blob> {
  const resim = await createImageBitmap(dosya).catch(() => {
    throw new FotoHatasi('Bu fotoğraf açılamadı, başka bir fotoğraf dene.')
  })
  const oran = Math.min(1, 700 / Math.max(resim.width, resim.height))
  const tuval = document.createElement('canvas')
  tuval.width = Math.max(1, Math.round(resim.width * oran))
  tuval.height = Math.max(1, Math.round(resim.height * oran))
  const kalem = tuval.getContext('2d')!
  kalem.fillStyle = '#fff'
  kalem.fillRect(0, 0, tuval.width, tuval.height)
  kalem.drawImage(resim, 0, 0, tuval.width, tuval.height)
  resim.close()

  const cevir = (tur: string) => new Promise<Blob | null>((bitti) => tuval.toBlob(bitti, tur, 0.82))
  const webp = await cevir('image/webp')
  // iPhone webp yapamıyor, orada jpeg kullanıyoruz
  const sonuc = webp?.type === 'image/webp' ? webp : await cevir('image/jpeg')
  if (!sonuc) throw new FotoHatasi('Fotoğraf hazırlanamadı, tekrar dene.')
  return sonuc
}

export class FotoHatasi extends Error {}

// Fotoğrafı yükler, veritabanına yazılacak adını döndürür
export async function fotoYukle(dosya: File) {
  const resim = await kucult(dosya)
  const ad = `y-${crypto.randomUUID()}`
  const { error } = await depo.upload(ad, resim, { contentType: resim.type, cacheControl: '31536000' })
  if (error) throw new FotoHatasi('Fotoğraf yüklenemedi. İnternetini kontrol edip tekrar dene.')
  return ad
}

// Artık kullanılmayan fotoğrafı siler. Silinemezse önemli değil, sadece yer kaplar.
export async function fotoSil(foto: string) {
  if (yuklenmisMi(foto)) await depo.remove([foto])
}
