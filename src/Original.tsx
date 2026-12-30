import { LANGUAGES, type ConvertInput } from '../shared/types'
import { useLanguage } from './i18n'
import { tagsOf } from './text'

interface Props extends Omit<ConvertInput, 'text'> {
  label?: string
  input: string
}

/** 내가 처음 쓴 말. 바로 아래 바꾼 문장과 견줘 볼 수 있다. */
export default function Original({ label, input, ...tags }: Props) {
  const { t, language } = useLanguage()
  return (
    <div className="original">
      <p className="meta">
        {label ?? t.original}
        {tagsOf(tags, t, language).map((tag) => <span key={tag} className="tag">{tag}</span>)}
      </p>
      <p className="said" lang={LANGUAGES[tags.language ?? '한국어']}>{input}</p>
    </div>
  )
}
