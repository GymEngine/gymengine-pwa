import { useEffect, useRef, useState } from 'react'

const THRESHOLD = 70
const MAX_PULL = 110

export function usePullToRefresh(onRefresh) { //hook personalizado para implementar la funcionalidad de "pull to refresh" en dispositivos móviles
  const [distance, setDistance] = useState(0)
  const [isPulling, setIsPulling] = useState(false)
  const startY = useRef(null)
  const currentDistance = useRef(0)

  useEffect(() => {
    function handleTouchStart(event) {
      startY.current = window.scrollY === 0 ? event.touches[0].clientY : null
    }

    function handleTouchMove(event) {
      if (startY.current === null) return

      const delta = event.touches[0].clientY - startY.current
      const pulled = Math.min(Math.max(delta, 0) * 0.5, MAX_PULL)

      currentDistance.current = pulled
      setDistance(pulled)
      setIsPulling(pulled > 0)
    }

    function finishPull(shouldRefresh) {
      if (startY.current === null) return

      if (shouldRefresh && currentDistance.current >= THRESHOLD) {
        onRefresh()
      }

      startY.current = null
      currentDistance.current = 0
      setDistance(0)
      setIsPulling(false)
    }

    function handleTouchEnd() {
      finishPull(true)
    }

    function handleTouchCancel() {
      finishPull(false)
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchend', handleTouchEnd)
    window.addEventListener('touchcancel', handleTouchCancel)

    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('touchcancel', handleTouchCancel)
    }
  }, [onRefresh])

  return { distance, isPulling, isReady: distance >= THRESHOLD }
}