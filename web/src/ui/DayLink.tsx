import type { MouseEvent, ReactNode } from 'react'
import { navigate } from '../navigation'

/** Troca de dia sem recarregar a página; com Ctrl, Cmd, Shift ou Alt, o navegador decide. */
export function DayLink({ path, children }: { path: string; children: ReactNode }) {
  const go = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(path)
  }
  return (
    <a href={path} onClick={go}>
      {children}
    </a>
  )
}
