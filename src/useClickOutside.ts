import { useEffect, type RefObject } from 'react'

/** 켜져 있는 동안 요소 바깥을 누르면 알린다. 글자를 끌어서 고르는 중이면 무시한다. */
export function useClickOutside(ref: RefObject<HTMLElement | null>, active: boolean, onOutside: () => void) {
  useEffect(() => {
    if (!active) return
    const listen = (e: MouseEvent) => {
      // 누른 버튼이 화면에서 이미 사라졌어도 경로에는 남아 있어 안쪽 클릭으로 알 수 있다.
      const inside = ref.current && e.composedPath().includes(ref.current)
      if (!inside && !window.getSelection()?.toString()) onOutside()
    }
    document.addEventListener('click', listen)
    return () => document.removeEventListener('click', listen)
  })
}
