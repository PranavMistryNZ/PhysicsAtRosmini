import { Fragment } from 'react';
import { MathText } from '../../components/content/MathText';
import { MdxLink } from '../../components/content/MdxLink';

const APP_LINK_PATTERN = /(\[[^\]]+\]\(\/[^)\s]*\))/;
const APP_LINK_PARTS = /^\[([^\]]+)\]\((\/[^)\s]*)\)$/;

/** Text with $...$ maths, **bold** and [text](/app/address) links. Only app addresses become links. */
export const RichText = ({ children }: { readonly children: string }) =>
  // split() with one capture group alternates text and link.
  children.split(APP_LINK_PATTERN).map((piece, index) => {
    const link = index % 2 === 1 ? APP_LINK_PARTS.exec(piece) : null;

    return link ? (
      <MdxLink key={index} href={link[2]}>
        {link[1]}
      </MdxLink>
    ) : (
      <Fragment key={index}>
        <MathText>{piece}</MathText>
      </Fragment>
    );
  });
