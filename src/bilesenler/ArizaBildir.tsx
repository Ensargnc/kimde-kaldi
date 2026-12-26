import { useState, type FormEvent } from 'react'
import { maviDugme, sadeDugme, yaziKutusu } from '../stil'

type Bilgiler = {
  bende: boolean // parça bendeyse bildirince rafa da döner
  bekliyor: boolean
  bildir: (aciklama: string) => Promise<boolean>
}

// "Bozuk mu?" düğmesi. Basınca ne olduğunu yazma kutusu açılır.
export function ArizaBildir({ bende, bekliyor, bildir }: Bilgiler) {
  const [acik, setAcik] = useState(false)

  async function gonder(olay: FormEvent<HTMLFormElement>) {
    olay.preventDefault()
    const aciklama = String(new FormData(olay.currentTarget).get('aciklama')).trim()
    if (aciklama && (await bildir(aciklama))) setAcik(false)
  }

  if (!acik) {
    return (
      <button
        type="button"
        onClick={() => setAcik(true)}
        className="mt-3 h-11 w-full cursor-pointer rounded-lg font-semibold text-mavi-koyu underline"
      >
        {bende ? 'Bozuk çıktı, bildir' : 'Raftakilerden biri bozuk'}
      </button>
    )
  }

  return (
    <form onSubmit={gonder} className="mt-5 border-t border-[#e2e8f0] pt-4">
      <label className="font-semibold">
        Nesi bozuk?
        <input
          name="aciklama"
          required
          maxLength={300}
          autoFocus
          autoComplete="off"
          placeholder="USB girişi kopuk…"
          className={yaziKutusu}
        />
      </label>
      {bende && (
        <p className="mt-2 text-gri">Gönderince parça senden düşer. Bozuk olanı hocaya ver.</p>
      )}
      <div className="mt-3 flex gap-2">
        <button type="submit" disabled={bekliyor} className={`${maviDugme} grow`}>
          Bildir
        </button>
        <button type="button" onClick={() => setAcik(false)} className={`${sadeDugme} h-12`}>
          Vazgeç
        </button>
      </div>
    </form>
  )
}
