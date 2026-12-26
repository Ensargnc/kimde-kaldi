import { createContext } from 'react'

// Üst menünün bilmesi gerekenler. Her ekrana tek tek taşımamak için buraya koyduk.
export const MenuBilgisi = createContext({ bendeKac: 0, geciken: 0, hoca: false })
