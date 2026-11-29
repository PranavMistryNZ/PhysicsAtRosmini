import { Fragment } from 'react';
import { MathText } from '../../../components/content/MathText';

/** Lines of text with $..$ maths and **bold**, separated by line breaks. */
export const Lines = ({ lines }: { readonly lines: readonly string[] }) =>
  lines.map((text, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {text.split('**').map((part, partIndex) => (partIndex % 2 ? <strong key={partIndex}><MathText>{part}</MathText></strong> : part && <MathText key={partIndex}>{part}</MathText>))}
    </Fragment>
  ));
