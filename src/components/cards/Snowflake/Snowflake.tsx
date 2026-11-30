type SnowflakeProps = {
  x: number;
  y: number;
  scale?: number;
  className?: string;
};

// SVG fragment: a line snowflake centered at (x, y). Stroke comes from `className`.
export function Snowflake({ x, y, scale = 1, className }: SnowflakeProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className={className}>
      <path d="M0 -8 V8 M-7 -4 L7 4 M-7 4 L7 -4" />
      <path d="M-2 -6 L0 -4 L2 -6 M-2 6 L0 4 L2 6" />
    </g>
  );
}
