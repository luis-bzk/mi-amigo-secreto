import { CLUB_STEM, SUIT_PATHS, type Suit } from '../suits';

type SuitShapeProps = {
  suit: Suit;
  transform?: string;
  className?: string;
};

// SVG fragment: must be rendered inside an <svg>. Takes its fill from `className` (currentColor).
export function SuitShape({ suit, transform, className }: SuitShapeProps) {
  return (
    <g transform={transform} className={className} fill="currentColor">
      {suit === 'club' ? (
        <>
          <circle cx="0" cy="-6" r="5.5" />
          <circle cx="-6" cy="2" r="5.5" />
          <circle cx="6" cy="2" r="5.5" />
          <path d={CLUB_STEM} />
        </>
      ) : (
        <path d={SUIT_PATHS[suit]} />
      )}
    </g>
  );
}
