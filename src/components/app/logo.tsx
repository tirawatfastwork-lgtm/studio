import type { SVGProps } from 'react';

export function Logo({ className, ...props }: { className?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={className}
      {...props}
    >
      <title>เพาะหุ้น Logo</title>
      {/* Pot */}
      <path
        d="M25 85 h50 v10 h-50 z"
        fill="hsl(var(--secondary-foreground))"
        opacity="0.8"
      />
      <path
        d="M30 70 h40 l5 15 h-50 z"
        fill="hsl(var(--primary))"
        opacity="0.7"
      />
      {/* Stem */}
      <rect
        x="47"
        y="50"
        width="6"
        height="20"
        rx="3"
        fill="hsl(var(--secondary-foreground))"
        opacity="0.6"
      />
      {/* Leaves */}
      <circle cx="50" cy="35" r="18" fill="hsl(var(--primary))" />
      <circle cx="40" cy="45" r="15" fill="hsl(var(--primary))" opacity="0.9" />
      <circle cx="60" cy="45" r="15" fill="hsl(var(--primary))" opacity="0.9" />
    </svg>
  );
}
