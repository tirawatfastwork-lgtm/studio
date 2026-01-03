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
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>เพาะหุ้น Logo</title>
      <path d="M12 2a10 10 0 0 0-10 10c0 5.52 4.48 10 10 10s10-4.48 10-10A10 10 0 0 0 12 2z" />
      <path d="M12 16c-2.25 0-4.75-1-4.75-4 0-1.75 1-3.25 2.25-4" />
      <path d="M12 16c2.25 0 4.75-1 4.75-4 0-1.75-1-3.25-2.25-4" />
      <path d="M12 18v4" />
      <path d="M12 2v2" />
    </svg>
  );
}
