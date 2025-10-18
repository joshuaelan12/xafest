import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2v20" />
      <path d="m5 12 7-7 7 7" />
      <path d="M19 12h-4.5a2.5 2.5 0 0 0-2.5 2.5V22" />
      <path d="M5 12h4.5a2.5 2.5 0 0 1 2.5 2.5V22" />
    </svg>
  );
}
