// Same drawing as app/icon.svg, which supplies the favicon
export default function Logo({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
      <rect width="64" height="64" rx="16" fill="#059669" />
      <path
        d="M20 16h25M20 26h25M21 16h8c14 0 14 21 0 21h-8l19 14"
        fill="none"
        stroke="#fff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
