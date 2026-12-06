import type { SizeField } from '../../sizes';

type SizeIconProps = {
  field: SizeField;
  className?: string;
};

// Hand-drawn line icons (same stroke style as lucide): t-shirt, trousers, shoe.
export function SizeIcon({ field, className }: SizeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {field === 'top' && (
        <>
          <path d="M9 3.5 4 6 2.5 10.5l3 1.2L7 10v10.5h10V10l1.5 1.7 3-1.2L20 6l-5-2.5" />
          <path d="M9 3.5a3 3 0 0 0 6 0" />
        </>
      )}
      {field === 'bottom' && (
        <>
          <path d="M6 3h12l1.5 18H14l-2-11-2 11H4.5z" />
          <path d="M6 6.5h12" />
          <path d="M12 6.5v3.5" />
        </>
      )}
      {field === 'shoes' && (
        <>
          <path d="M3 17.5V9.5c0-.8.7-1.5 1.5-1.5H8l1.8 3.2c.4.7 1.1 1.1 1.9 1.3l6.6 1.4c1.6.3 2.7 1.7 2.7 3.3v.3H3z" />
          <path d="M3 20.5h18" />
          <path d="m10.5 12.6 1-1.6" />
          <path d="m13 13.2 1-1.6" />
        </>
      )}
    </svg>
  );
}
