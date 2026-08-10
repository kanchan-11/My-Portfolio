import { useEffect, useState } from 'react'
import App from './App'
import Draw from './pages/Draw'

/*
  Two pages, one bundle, no router: the studio lives at #/draw and everything else is
  the portfolio. A hash keeps the in-page section links working and needs no rewrite
  rule wherever this is hosted.
*/

export default function Root() {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash)
    }

    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('popstate', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('popstate', handleHashChange)
    }
  }, [])

  const isDraw = hash.includes('/draw')

  useEffect(() => {
    window.scrollTo(0, 0)
    document.body.style.overflow = ''
    document.body.style.height = ''
    document.documentElement.style.overflow = ''
    document.documentElement.style.height = ''
  }, [isDraw])

  return isDraw ? <Draw /> : <App />
}
