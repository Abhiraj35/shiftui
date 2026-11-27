import { cn } from "@/lib/utils";

export const LogoMark = ({
  className,
  ...props
}: React.ComponentProps<"svg">) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 512 512"
    fill="none"
    stroke="currentColor"
    strokeWidth="16"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("size-4", className)}
    {...props}
  >
    <polygon points="256,64 426.6,162.5 256,261 85.4,162.5" />
    <path d="M85.4 162.5 L256 261 L256 448 L85.4 349.5 Z" />
    <path d="M426.6 162.5 L256 261 L256 448 L426.6 349.5 Z" />
    <line x1="256" y1="261" x2="256" y2="448" />
    <polyline points="170.7,211.7 256,261 341.3,211.7" />
    <path d="M170.7 311 L213.3 335.5 L170.7 360" />
    <path d="M341.3 311 L298.7 335.5 L341.3 360" />
    <line x1="256" y1="64" x2="256" y2="162.5" />
    <polyline points="170.7,113.2 256,162.5 341.3,113.2" />
  </svg>
);

export const getLogoMarkSVG = (color: string) => `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none" stroke="${color}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="256,64 426.6,162.5 256,261 85.4,162.5"/>
    <path d="M85.4 162.5 L256 261 L256 448 L85.4 349.5 Z"/>
    <path d="M426.6 162.5 L256 261 L256 448 L426.6 349.5 Z"/>
    <line x1="256" y1="261" x2="256" y2="448"/>
    <polyline points="170.7,211.7 256,261 341.3,211.7"/>
    <path d="M170.7 311 L213.3 335.5 L170.7 360"/>
    <path d="M341.3 311 L298.7 335.5 L341.3 360"/>
    <line x1="256" y1="64" x2="256" y2="162.5"/>
    <polyline points="170.7,113.2 256,162.5 341.3,113.2"/>
  </svg>
`;
