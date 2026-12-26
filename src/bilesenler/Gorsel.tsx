import { yuklenenAdres, yuklenmisMi } from '../fotoYukle'
import { Sekil } from './Sekil'

type Bilgiler = {
  parca: { foto: string; sekil: string }
  bitti?: boolean
  className: string
}

// Parçanın fotoğrafı. Fotoğrafı yoksa çizimi gösterilir. Rafta kalmadıysa solgun görünür.
export function Gorsel({ parca, bitti = false, className }: Bilgiler) {
  if (!parca.foto) return <Sekil sekil={parca.sekil} bitti={bitti} className={className} />
  const solgun = bitti ? 'opacity-45 grayscale' : ''
  if (yuklenmisMi(parca.foto)) {
    return (
      <span className={`${className} flex items-center justify-center`}>
        <img
          src={yuklenenAdres(parca.foto)}
          alt=""
          className={`max-h-full max-w-full rounded-lg ${solgun}`}
        />
      </span>
    )
  }
  return (
    <img
      src={`${import.meta.env.BASE_URL}parcalar/${parca.foto}.webp`}
      alt=""
      className={`${className} object-contain ${solgun}`}
    />
  )
}
