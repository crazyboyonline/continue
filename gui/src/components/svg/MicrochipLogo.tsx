interface MicrochipLogoProps {
  height?: number;
  width?: number;
  className?: string;
}

export default function MicrochipLogo({
  height = 18,
  width = 18,
  className = "",
}: MicrochipLogoProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Microchip Logo"
    >
      <circle cx="32" cy="32" r="32" fill="#E4002B" />
      <path
        d="M30 16c-2.21 0-4 1.79-4 4v4h-4c-2.21 0-4 1.79-4 4v12c0 2.21 1.79 4 4 4h4v4c0 2.21 1.79 4 4 4h12c2.21 0 4-1.79 4-4v-4h4c2.21 0 4-1.79 4-4V28c0-2.21-1.79-4-4-4h-4v-4c0-2.21-1.79-4-4-4H30zm2 8h10v10h-6v6H26V30h6v-6z"
        fill="white"
      />
    </svg>
  );
}

