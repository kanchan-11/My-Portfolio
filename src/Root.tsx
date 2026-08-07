import { useSyncExternalStore } from 'react'
import App from './App'
import Draw from './pages/Draw'

/*
  Two pages, one bundle, no router: the studio lives at #/draw and everything else is
  the portfolio. A hash keeps the in-page section links working and needs no rewrite
  rule wherever this is hosted.
*/

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function Root() {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => '',
  )
  return hash.startsWith('#/draw') ? <Draw /> : <App />
}
