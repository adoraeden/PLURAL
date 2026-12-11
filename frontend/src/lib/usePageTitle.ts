import { useEffect } from 'react'

export function usePageTitle(title: string): void {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · PLURAL`
    return () => {
      document.title = previous
    }
  }, [title])
}
