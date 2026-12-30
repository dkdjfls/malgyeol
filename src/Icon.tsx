const HEART = 'M19 14c1.500-1.460 3-3.210 3-5.500A5.500 5.500 0 0 0 16.500 3c-1.760 0-3 .5-4.500 2-1.500-1.500-2.740-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4.050 3 5.500l7 7Z'

const PATHS = {
  talk: 'M7.900 20A9 9 0 1 0 4 16.100L2 22Z',
  ask: `${HEART}M12 5 9.040 7.960a2.170 2.170 0 0 0 0 3.080c.82.82 2.130.85 3 .07l2.070-1.900a2.820 2.820 0 0 1 3.790 0l2.960 2.660M18 15l-2-2M15 18l-2-2`,
  heart: HEART,
  work: 'M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12h20',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3',
  stop: 'M8 7h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z',
  up: 'M12 19V5M5.500 11.500 12 5l6.500 6.500',
  right: 'M5 12h14M12.500 5.500 19 12l-6.500 6.500',
  menu: 'M4 8h16M4 16h10',
}

export default function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
