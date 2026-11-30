import { Fragment } from 'react';
import { MathText } from '../../../components/content/MathText';

/** A line of lab text: $...$ maths and **bold**. */
export const RichLine = ({ children }: { readonly children: string }) =>
  children.split('**').map((part, index) => <Fragment key={index}>{index % 2 ? <strong><MathText>{part}</MathText></strong> : <MathText>{part}</MathText>}</Fragment>);
