import type { SixMServer } from '../types/sixm';

export function SixMpBrandEmblem({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="7"
        fill="#22252D"
        stroke="#363B47"
        strokeWidth="1.5"
      />
      <path
        d="M10 11.5L16 8L22 11.5V20.5L16 24L10 20.5V11.5Z"
        stroke="#F3F4F6"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <text
        x="16"
        y="19.2"
        textAnchor="middle"
        fill="#F3F4F6"
        fontSize="10"
        fontWeight="800"
        fontFamily="Manrope, sans-serif"
      >
        6
      </text>
    </svg>
  );
}

export function ServerEmblem({
  type,
  className = 'w-6 h-6',
}: {
  type: SixMServer['emblemType'];
  className?: string;
}) {
  switch (type) {
    case 'leonida':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 3L23.5 8.5V19.5L14 25L4.5 19.5V8.5L14 3Z"
            stroke="#E5E7EB"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="14" r="3.5" stroke="#E5E7EB" strokeWidth="1.6" />
        </svg>
      );
    case 'vice':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <polygon
            points="14,3 24,14 14,25 4,14"
            stroke="#E5E7EB"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M10.5 14L14 10.5L17.5 14L14 17.5Z" fill="#E5E7EB" />
        </svg>
      );
    case 'larp':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <rect
            x="5"
            y="5"
            width="18"
            height="18"
            rx="4"
            stroke="#D1D5DB"
            strokeWidth="1.6"
          />
          <path
            d="M10 10V18H18"
            stroke="#D1D5DB"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'gimzzy':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <circle cx="14" cy="14" r="9.5" stroke="#D1D5DB" strokeWidth="1.6" />
          <path
            d="M17.5 11.5C16.5 10.3 15.2 9.8 13.8 9.8C11.4 9.8 9.8 11.6 9.8 14C9.8 16.4 11.4 18.2 13.9 18.2C16.1 18.2 17.7 16.8 18 14.5H14"
            stroke="#D1D5DB"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return <SixMpBrandEmblem className={className} />;
  }
}
