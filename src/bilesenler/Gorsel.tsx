import { Sekil } from './Sekil'

type Bilgiler = {
  parca: { foto: string; sekil: string }
  bitti?: boolean
  className: string
}

// Parçanın fotoğrafı. Fotoğrafı yoksa çizimi gösterilir. Rafta kalmadıysa solgun görünür.
export function Gorsel({ parca, bitti = false, className }: Bilgiler) {
  if (!parca.foto) return <Sekil sekil={parca.sekil} bitti={bitti} className={className} />
  return (
    <img
      src={`${import.meta.env.BASE_URL}parcalar/${parca.foto}.webp`}
      alt=""
      className={`${className} object-contain ${bitti ? 'opacity-45 grayscale' : ''}`}
    />
  )
}
