import { cn } from '@/lib/utils';
import type { SVGProps } from 'react';

const Logo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
    className={cn('text-primary', props.className)}
  >
    <path d="M7 21h10" />
    <path d="M10 21v-5.5a2.5 2.5 0 0 1 5 0V21" />
    <path d="M12 3v1" />
    <path d="M19.07 4.93l-.7.7" />
    <path d="M4.93 19.07l-.7.7" />
    <path d="M21 12h-1" />
    <path d="M4 12H3" />
    <path d="M16 8.5a4 4 0 0 0-8 0" />
    <path d="M4.93 4.93l.7.7" />
  </svg>
);
export default Logo;
