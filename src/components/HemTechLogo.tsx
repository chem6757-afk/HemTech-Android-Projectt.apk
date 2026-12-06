interface HemTechLogoProps {
  size?: number;
  inverted?: boolean;
}

export function HemTechLogo({ size = 34, inverted = false }: HemTechLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={inverted ? '#FFFFFF' : '#1557B8'}
        />
        <circle cx="20" cy="14" r="5" fill="#F58232" />
        <path
          d="M7 27L15.5 16.5L21 23L25.5 18L33 27H7Z"
          fill={inverted ? '#1557B8' : '#FFFFFF'}
        />
        <path
          d="M11 31.5C14 29.8 17.5 29.8 20 31.5C22.5 29.8 26 29.8 29 31.5"
          stroke="#F58232"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`text-lg font-extrabold tracking-tight ${
          inverted ? 'text-white' : 'text-[#0F1E3D]'
        }`}
      >
        Hem<span className="text-[#F58232]">Tech</span>
      </span>
    </span>
  );
}
