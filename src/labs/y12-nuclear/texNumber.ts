import { fmt } from '../../simulation/format';

const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const POWER_OF_TEN = /×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/;

/** A number as short TeX text, with a x10 power written as a TeX exponent. */
export const texNumber = (value: number, figures?: number) =>
  fmt(value, figures).replace(POWER_OF_TEN, (_match, exponent: string) => {
    const digits = [...exponent].map((char) => (char === '⁻' ? '-' : SUPERSCRIPT_DIGITS.indexOf(char))).join('');

    return ` \\times 10^{${digits}}`;
  });

/** Reads a typed quantity such as "3e8", "3 x 10^8" or "-2", and gives NaN when it is not a number. */
export const parseQuantity = (text: string) => Number.parseFloat(text.trim().replace(/\s/g, '').replace(/×10\^?/g, 'e').replace(/x10\^?/gi, 'e').replace(/[−–]/g, '-'));
