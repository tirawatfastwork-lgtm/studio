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
      <path d="M7 10v.01" />
      <path d="M11 10v.01" />
      <path d="M13 10v.01" />
      <path d="M17 10v.01" />
      <path d="M7 14v.01" />
      <path d="M11 14v.01" />
      <path d="M13 14v.01" />
      <path d="M17 14v.01" />
      <path d="M12 20v-8" />
      <path d="M12 4V2" />
      <path d="M12 8a2 2 0 0 1 2 2h0a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2h0a2 2 0 0 1 2-2Z" />
      <path d="M8.5 7.5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2Z" />
      <path d="M15.5 7.5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2Z" />
      <path d="M8.5 15.5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2Z" />
      <path d="M15.5 15.5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2Z" />
    </svg>
  );
}
