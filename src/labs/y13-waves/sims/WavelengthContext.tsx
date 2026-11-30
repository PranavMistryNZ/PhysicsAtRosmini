import { createContext, useContext, useState, type ReactNode } from 'react';

export const DEFAULT_WAVELENGTH_NM = 550;

type Wavelength = readonly [number, (nm: number) => void];

const WavelengthContext = createContext<Wavelength>([DEFAULT_WAVELENGTH_NM, () => undefined]);

/** Shares one wavelength between the path-difference diagram and the double-slit lab on the same page. */
export const SharedWavelength = ({ children }: { readonly children: ReactNode }) => {
  const state = useState(DEFAULT_WAVELENGTH_NM);

  return <WavelengthContext value={state}>{children}</WavelengthContext>;
};

export const useWavelength = () => useContext(WavelengthContext);
