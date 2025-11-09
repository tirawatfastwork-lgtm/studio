import type { SVGProps } from 'react';

export function GoogleIcon(props: SVGProps<SVGSVGElement>) {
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
        <title>Google icon</title>
        <path d="M15.5 10.2c.3-.2.6-.4.8-.7 1-1.1 1.2-2.6.5-3.8-.7-1.3-2.1-2-3.5-2-1.2 0-2.3.6-3 1.6-.7 1-1 2.3-.8 3.5.2 1.3 1.1 2.5 2.2 3 .2.1.4.2.6.3m-1.2 1.2c-1.3.9-2.8 1.2-4.3 1-.7-.1-1.4-.3-2.1-.6-.7-.3-1.4-.8-1.9-1.3-1.3-1.3-2.1-3-2.1-4.8s.8-3.5 2.1-4.8C5.8 2.8 7.5 2 9.3 2c1.3 0 2.6.5 3.5 1.4.9.9 1.4 2.2 1.4 3.5s-.5 2.6-1.4 3.5c-.2.2-.4.4-.7.6" />
        <path d="M18.8 21.8c-1.2-1.3-1.9-3-1.9-4.8s.7-3.5 1.9-4.8c1.3-1.2 3-1.9 4.8-1.9h.1c1.8 0 3.5.7 4.8 1.9 1.2 1.3 1.9 3 1.9 4.8s-.7 3.5-1.9 4.8c-1.3 1.2-3 1.9-4.8 1.9h-.1c-1.8 0-3.6-.7-4.8-1.9z" />
    </svg>
  );
}
