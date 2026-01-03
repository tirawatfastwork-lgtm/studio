import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
        <title>เพาะหุ้น Logo</title>
        <path d="M12 22v-4" />
        <path d="M15.54 15.54c.63-.63 1-1.47 1-2.34s-.37-1.71-1-2.34c-1.27-1.27-3.41-1.27-4.68 0-.63.63-1 1.47-1 2.34s.37 1.71 1 2.34a3.31 3.31 0 0 0 4.68 0Z" />
        <path d="M12 12v-2" />
        <path d="M19.78 19.78a11.93 11.93 0 0 0-3.23-3.23" />
        <path d="m4.22 19.78 3.23-3.23" />
        <path d="M12 2a9.96 9.96 0 0 0-6.79 3.09 9.96 9.96 0 0 0-2.3 8.3A9.96 9.96 0 0 0 8.5 21.05" />
        <path d="M12 2c3.31 0 6.22 1.62 8.08 4.09" />
        <path d_ignore="M21.09 11.12a9.96 9.96 0 0 0-2.3-8.3" />
    </svg>
  );
}
