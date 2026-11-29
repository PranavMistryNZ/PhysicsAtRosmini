import { createContext, use } from 'react';

/** Router path of the open lab, for example '/y13/modern'. Links inside lesson content are relative to it. */
export const LabPathContext = createContext<string | undefined>(undefined);

export const useLabPath = (): string => {
  const path = use(LabPathContext);
  if (path === undefined) throw new Error('useLabPath: no lab is open, render inside LabLayout');

  return path;
};
