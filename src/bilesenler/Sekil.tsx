type Bilgiler = {
  sekil: string
  bitti?: boolean
  className: string
}

// Parçanın çizimi. Rafta varsa dolu, hepsi alındıysa kesik çizgili.
export function Sekil({ sekil, bitti = false, className }: Bilgiler) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d={sekil}
        fillRule="evenodd"
        strokeWidth="1.5"
        strokeDasharray="3 3"
        className={bitti ? 'fill-none stroke-current' : 'fill-current'}
      />
    </svg>
  )
}
