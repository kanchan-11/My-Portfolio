import gsap from 'gsap'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { SplitText } from 'gsap/SplitText'

/*
  Shared motion vocabulary. Everything the sections do goes through here so a timing
  decision is made once rather than re-typed six times with slightly different numbers.
*/

/** Height of the fixed header. Anchor scrolls stop this far short of a heading. */
export const HEADER_OFFSET = 88

export const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Scroll to an element or selector.
 *
 * Native anchor jumping cannot be used: ScrollSmoother moves the page with a
 * transform, so the browser's own idea of where `#work` sits is stale. Route every
 * in-page link through the smoother when it exists, and through ScrollToPlugin when
 * it does not (reduced motion, or before the smoother is built).
 */
export function scrollToTarget(target: string | Element) {
  const smoother = ScrollSmoother.get()
  const animate = !reducedMotion()

  if (smoother) {
    smoother.scrollTo(target, animate, `top ${HEADER_OFFSET}px`)
    return
  }

  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return

  gsap.to(window, {
    duration: animate ? 0.9 : 0,
    ease: 'inkInOut',
    // autoKill lets the reader take the scroll back mid-flight instead of fighting it.
    scrollTo: { y: el, offsetY: HEADER_OFFSET, autoKill: true },
    overwrite: 'auto',
  })
}

type SplitRevealVars = {
  /** Element whose position starts the reveal. Defaults to the split element itself. */
  trigger?: Element | null
  start?: string
  stagger?: number
  duration?: number
  /** How far below its line each line starts, as a percentage of its own height. */
  from?: number
  delay?: number
}

/**
 * Line-by-line text entrance, masked so each line rises out of the one above it.
 *
 * `autoSplit` re-splits when the webfont lands or the element changes width — without
 * it, lines are measured against the fallback font and break in the wrong places. The
 * animation is created inside `onSplit` and returned from it, which is what lets
 * SplitText revert the old tween and hand its progress to the new one on a re-split;
 * build the tween outside and a resize would strand half-revealed text.
 */
export function splitReveal(target: gsap.DOMTarget, vars: SplitRevealVars = {}) {
  const {
    trigger,
    start = 'top 85%',
    stagger = 0.09,
    duration = 0.9,
    from = 105,
    delay = 0,
  } = vars

  return SplitText.create(target, {
    type: 'lines,words',
    mask: 'lines',
    linesClass: 'split-line',
    // Keeps the whole sentence as one label for screen readers rather than a stack
    // of per-line divs.
    aria: 'auto',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: from,
        duration,
        delay,
        stagger,
        ease: 'ink',
        scrollTrigger: {
          trigger: trigger ?? (self.elements[0] as Element),
          start,
          once: true,
        },
      }),
  })
}
