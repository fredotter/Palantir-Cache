const stroke = { stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const paths = {
  home: "M3.5 9L10 3.5 16.5 9v7.5h-4.5v-5H8v5H3.5V9z",
  clock: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6v4l2.5 1.5",
  flask: "M8 3h4M9 3v5l-4.5 7.5A1 1 0 005.4 17h9.2a1 1 0 00.9-1.5L11 8V3",
  swap: "M3 7h12l-3-3M17 13H5l3 3",
  list: "M4 5h12M4 10h12M4 15h8",
  search: "M8.5 3a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM12.500 12.500L17 17",
  pin: "M10 18s5.5-5.3 5.5-9.6a5.5 5.5 0 0 0-11 0C4.5 12.700 10 18 10 18zM10 6.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  truck: "M2.500 5h9v9h-9zM11.500 8h3.500l2.500 3v3h-6M5.500 13.500v1.500M14.500 13.500v1.500",
  check: "M4 10.500l4 4 8-9",
  close: "M5.500 5.500l9 9M14.500 5.500l-9 9",
};
export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d={paths[name]} {...stroke} />
    </svg>
  );
}
export function Mark({ width = 18, height = 27 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 24" fill="currentColor" aria-hidden="true">
      <rect x="8" y="0" width="8" height="8" /><rect x="0" y="8" width="8" height="8" /><rect x="8" y="16" width="8" height="8" />
    </svg>
  );
}
