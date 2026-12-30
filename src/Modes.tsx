import { useLanguage } from './i18n'

export type Mode = 'polish' | 'find'

/** 두 기능을 오가는 탭 */
export default function Modes({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  const { t } = useLanguage()
  return (
    <div className="modes" role="group" aria-label={t.modesLabel}>
      {(['polish', 'find'] as const).map((m) => (
        <button key={m} type="button" aria-pressed={m === mode} onClick={() => onChange(m)}>{t.modes[m]}</button>
      ))}
    </div>
  )
}
