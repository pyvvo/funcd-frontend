import { FC, RefObject } from 'react';

interface IGoo {
  id: string;
  blurRef: RefObject<SVGFEGaussianBlurElement | null>;
}

// What makes two shapes flow into one, as drops do: it blurs them, then keeps
// what is dense enough. Text never goes through it.
const Goo: FC<IGoo> = ({ id, blurRef }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
    {/* in sRGB, or the colors change while it is on */}
    <filter
      id={id}
      x="-20%"
      y="-60%"
      width="140%"
      height="220%"
      colorInterpolationFilters="sRGB">
      <feGaussianBlur
        ref={blurRef}
        in="SourceGraphic"
        stdDeviation={0}
        result="blur"
      />
      <feColorMatrix
        in="blur"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
      />
    </filter>
  </svg>
);

/** The filter while it moves, none at rest: the shapes are then sharp, and cost nothing. */
export const setGoo = (
  layer: HTMLElement | null,
  blur: SVGFEGaussianBlurElement | null,
  id: string,
  amount: number
) => {
  if (!layer || !blur) return;
  const isOn = amount > 0.2;
  layer.style.filter = isOn ? `url(#${id})` : 'none';
  if (isOn) blur.setAttribute('stdDeviation', amount.toFixed(2));
};

export default Goo;
