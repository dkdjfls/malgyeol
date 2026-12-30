/** 답을 건네는 AI의 얼굴 */
export default function Robot({ size = 40 }: { size?: number }) {
  return (
    <svg className="robot" width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="var(--mint)" />
      <g stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 15v-4" />
        <circle cx="24" cy="9.5" r="1.4" fill="#fff" />
        <rect x="11.5" y="15" width="25" height="14.5" rx="7.2" />
        <path d="M8.5 20.5v3.5M39.500 20.500v3.500M21 25.200c1.700 1.500 4.300 1.500 6 0" />
        <path d="M14 40c0-4 2.600-6.500 6.500-6.500h7c3.900 0 6.500 2.500 6.500 6.500" />
      </g>
      <g fill="#fff">
        <circle cx="18.500" cy="21.500" r="1.900" />
        <circle cx="29.500" cy="21.500" r="1.900" />
      </g>
    </svg>
  )
}
