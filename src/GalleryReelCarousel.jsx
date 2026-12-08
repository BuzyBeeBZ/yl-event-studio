import { Maximize2, Play } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './gallery-reel-carousel.css'

const MIN_CARD_COUNT = 10
const PITCH = 196
const AUTO_SPEED = -50

const wrap = (value, length) => ((value % length) + length) % length
const pointBetween = (from, to, distance) => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1
  const ratio = Math.min(distance / length, 0.45)
  return [from[0] + (to[0] - from[0]) * ratio, from[1] + (to[1] - from[1]) * ratio]
}

// Round each corner of the four-sided silhouette instead of rounding its bounding box.
function roundedQuad(points, radius = 15) {
  const rounded = points.map((point, index) => ({
    point,
    incoming: pointBetween(point, points[(index + points.length - 1) % points.length], radius),
    outgoing: pointBetween(point, points[(index + 1) % points.length], radius),
  }))
  let path = `M ${rounded[0].incoming.join(' ')}`
  rounded.forEach(({ point, outgoing }, index) => {
    path += ` Q ${point.join(' ')} ${outgoing.join(' ')}`
    path += ` L ${rounded[(index + 1) % rounded.length].incoming.join(' ')}`
  })
  return `${path} Z`
}

function useSystemReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(preference.matches)
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])
  return reduced
}

/**
 * A curved strip of event media. items accept { src, alt, label, video?, preview? }.
 * onOpen receives the original item. paused stops both drifting and video.
 */
export default function GalleryReelCarousel({ items = [], label = 'Event photographs', mediaName = 'photographs', paused = false, reducedMotion = false, onOpen }) {
  const hostRef = useRef(null)
  const cardRefs = useRef([])
  const controllerRef = useRef(null)
  const latestRef = useRef({ paused, onOpen })
  const instructionId = useId()
  const systemReducedMotion = useSystemReducedMotion()
  const motionReduced = reducedMotion || systemReducedMotion
  const [dragging, setDragging] = useState(false)
  const cards = useMemo(() => {
    if (!items.length) return []
    // Repeat complete collections so the loop seam never repeats a truncated sequence.
    const count = Math.ceil(MIN_CARD_COUNT / items.length) * items.length
    return Array.from({ length: count }, (_, index) => items[index % items.length])
  }, [items])
  latestRef.current = { paused, onOpen }

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host || !cards.length) return undefined
    const loopWidth = cards.length * PITCH

    let offset = 0
    let velocity = 0
    let width = 1440
    let baseWidth = 1440
    let scale = 1
    let pointerScale = 1
    let bandHeight = 420
    let frame = 0
    let lastTime = 0
    let clock
    let pointer = null
    let keyboardFocus = false
    let suppressClick = false
    let disposed = false
    let visibleCards = []

    const time = () => typeof clock?.currentTime === 'number' ? clock.currentTime : performance.now()
    const canAnimate = () => !motionReduced && !latestRef.current.paused && !keyboardFocus && !pointer && !document.hidden

    const syncCardVideo = (card) => {
      const video = card?.querySelector('video')
      if (!video) return
      if (latestRef.current.paused || document.hidden || card.style.visibility !== 'visible') {
        if (!video.paused) video.pause()
      } else if (video.paused) {
        video.play().catch(() => {})
      }
    }
    const syncVideos = () => cardRefs.current.forEach(syncCardVideo)

    const draw = () => {
      const center = baseWidth / 2
      const curveRadius = baseWidth === 640 ? 500 : 706
      const bandCenter = bandHeight / scale / 2
      visibleCards = []

      cards.forEach((_, index) => {
        const card = cardRefs.current[index]
        if (!card) return
        const unpushed = wrap(index * PITCH + offset + loopWidth / 2, loopWidth) - loopWidth / 2
        const x = center + unpushed * (1 + 0.083 * (unpushed / curveRadius) ** 2)
        const distance = Math.abs(x - center) / curveRadius
        const cardWidth = 170 + 48 * distance ** 2
        const leftHeight = 280 + 92 * (Math.abs(x - cardWidth / 2 - center) / curveRadius) ** 2.6
        const rightHeight = 280 + 92 * (Math.abs(x + cardWidth / 2 - center) / curveRadius) ** 2.6
        const cardHeight = Math.max(leftHeight, rightHeight)
        const y = bandCenter - 12 * distance ** 2
        const leftInset = (cardHeight - leftHeight) / 2
        const rightInset = (cardHeight - rightHeight) / 2
        const bottomCrop = y + cardHeight / 2 - bandHeight / scale
        const left = x - cardWidth / 2
        const fullyVisible = left >= 0 && left + cardWidth <= baseWidth
        const visible = left + cardWidth > 0 && left < baseWidth
        const path = roundedQuad([
          [0, leftInset],
          [cardWidth, rightInset],
          [cardWidth, rightInset + rightHeight],
          [0, leftInset + leftHeight],
        ])

        card.style.width = `${cardWidth}px`
        card.style.height = `${cardHeight}px`
        card.style.transform = `translate3d(${left}px, ${y - cardHeight / 2}px, 0)`
        card.style.clipPath = `path('${path}')`
        const visibility = visible ? 'visible' : 'hidden'
        if (card.style.visibility !== visibility) {
          card.style.visibility = visibility
          syncCardVideo(card)
        }
        card.style.setProperty('--gallery-reel-card-height', `${cardHeight}px`)
        card.style.setProperty('--gallery-reel-control-inset', `${Math.max(leftInset, rightInset, bottomCrop) + 18}px`)
        card.tabIndex = fullyVisible ? 0 : -1
        card.setAttribute('aria-hidden', visible ? 'false' : 'true')
        if (fullyVisible) visibleCards.push({ index, distance: Math.abs(x - center) })
      })
      host.dataset.offset = offset.toFixed(3)
    }

    const stop = () => {
      window.cancelAnimationFrame(frame)
      frame = 0
      clock?.pause()
    }
    const tick = () => {
      frame = 0
      if (disposed || !canAnimate()) return
      const now = time()
      const delta = Math.max(0, Math.min((now - lastTime) / 1000, 0.05))
      lastTime = now
      // A fling loses about 95% of its speed in one second, then the ambient drift remains.
      velocity *= Math.exp(-3.2 * delta)
      if (Math.abs(velocity) < 0.1) velocity = 0
      offset = wrap(offset + (AUTO_SPEED + velocity) * delta, loopWidth)
      draw()
      frame = window.requestAnimationFrame(tick)
    }
    const resume = () => {
      if (disposed || frame || !canAnimate()) return
      clock?.play()
      lastTime = time()
      frame = window.requestAnimationFrame(tick)
    }
    const sync = () => {
      if (canAnimate()) resume()
      else stop()
    }
    const resize = () => {
      const bounds = host.getBoundingClientRect()
      width = parseFloat(getComputedStyle(host).width) || host.clientWidth
      baseWidth = window.matchMedia('(max-width: 820px), (max-height: 560px)').matches ? 640 : 1440
      scale = width / baseWidth || 1
      pointerScale = bounds.width / baseWidth || scale
      host.style.setProperty('--gallery-reel-band-height', `${baseWidth === 640 ? 250 : 420 * scale}px`)
      host.style.setProperty('--gallery-reel-stage-width', `${baseWidth}px`)
      host.style.setProperty('--gallery-reel-scale', scale)
      bandHeight = parseFloat(getComputedStyle(host).height) || 420 * scale
      draw()
    }

    if (!motionReduced && document.documentElement.animate) {
      clock = document.documentElement.animate([], { duration: 1e9 })
      clock.pause()
      clock.currentTime = 0
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    const onVisibility = () => {
      sync()
      syncVideos()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', resize)
    resize()

    const finishPointer = (event, cancelled = false) => {
      if (!pointer || (event && event.pointerId !== pointer.id)) return
      const released = pointer
      pointer = null
      suppressClick = cancelled || released.distance > 7
      if (cancelled || motionReduced || latestRef.current.paused || performance.now() - released.time > 100) velocity = 0
      if (released.captureTarget.hasPointerCapture(released.id)) released.captureTarget.releasePointerCapture(released.id)
      setDragging(false)
      sync()
    }

    controllerRef.current = {
      sync,
      syncVideos,
      pointerDown(event) {
        if ((event.pointerType === 'mouse' && event.button !== 0) || pointer) return
        keyboardFocus = false
        suppressClick = false
        velocity = 0
        const captureTarget = event.target.closest('.gallery-reel-carousel-card') || host
        pointer = { id: event.pointerId, captureTarget, x: event.clientX, startX: event.clientX, time: performance.now(), distance: 0 }
        stop()
        captureTarget.setPointerCapture(event.pointerId)
        setDragging(true)
      },
      pointerMove(event) {
        if (!pointer || event.pointerId !== pointer.id) return
        const now = performance.now()
        const delta = event.clientX - pointer.x
        const elapsed = Math.max(now - pointer.time, 8) / 1000
        offset = wrap(offset + delta / pointerScale, loopWidth)
        velocity = velocity * 0.25 + (delta / pointerScale / elapsed) * 0.75
        pointer.distance = Math.max(pointer.distance, Math.abs(event.clientX - pointer.startX))
        pointer.x = event.clientX
        pointer.time = now
        draw()
      },
      pointerUp: (event) => finishPointer(event),
      pointerCancel: (event) => finishPointer(event, true),
      click(event, item) {
        if (suppressClick && event.detail !== 0) {
          event.preventDefault()
          suppressClick = false
          return
        }
        latestRef.current.onOpen?.(item)
      },
      keyDown(event) {
        if (event.key === 'Enter' && event.target === host) {
          event.preventDefault()
          const centered = visibleCards.reduce((closest, card) => !closest || card.distance < closest.distance ? card : closest, null)
          if (centered) latestRef.current.onOpen?.(cards[centered.index])
          return
        }
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        keyboardFocus = true
        velocity = 0
        stop()
        offset = wrap(offset + (event.key === 'ArrowLeft' ? PITCH : -PITCH), loopWidth)
        draw()
        const centered = visibleCards.sort((a, b) => a.distance - b.distance)[0]
        if (centered) cardRefs.current[centered.index]?.focus({ preventScroll: true })
      },
      focus(event) {
        if (event.target.matches(':focus-visible')) {
          keyboardFocus = true
          stop()
        }
      },
      blur(event) {
        if (event.relatedTarget && host.contains(event.relatedTarget)) return
        keyboardFocus = false
        sync()
      },
    }
    sync()

    return () => {
      disposed = true
      stop()
      clock?.cancel()
      resizeObserver.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      controllerRef.current = null
      if (pointer && pointer.captureTarget.hasPointerCapture(pointer.id)) pointer.captureTarget.releasePointerCapture(pointer.id)
    }
  }, [cards, motionReduced])

  useEffect(() => {
    controllerRef.current?.sync()
    controllerRef.current?.syncVideos()
  }, [paused, motionReduced, cards])

  return (
    <div
      aria-describedby={instructionId}
      aria-label={label}
      aria-roledescription="carousel"
      className={`gallery-reel-carousel${dragging ? ' is-dragging' : ''}`}
      onBlurCapture={(event) => controllerRef.current?.blur(event)}
      onFocusCapture={(event) => controllerRef.current?.focus(event)}
      onKeyDown={(event) => controllerRef.current?.keyDown(event)}
      onLostPointerCapture={(event) => controllerRef.current?.pointerCancel(event)}
      onPointerCancel={(event) => controllerRef.current?.pointerCancel(event)}
      onPointerDown={(event) => controllerRef.current?.pointerDown(event)}
      onPointerMove={(event) => controllerRef.current?.pointerMove(event)}
      onPointerUp={(event) => controllerRef.current?.pointerUp(event)}
      ref={hostRef}
      role="group"
      tabIndex={0}
    >
      <p className="gallery-reel-carousel-instructions" id={instructionId}>Drag to explore. Use the left and right arrow keys to move through the {mediaName}, and Enter to open one.</p>
      <div className="gallery-reel-carousel-stage">
        {cards.map((item, index) => (
          <button
            aria-label={`View ${item.label || item.alt || 'event photograph'}`}
            className="gallery-reel-carousel-card"
            key={`${index}-${item.src}`}
            onClick={(event) => controllerRef.current?.click(event, item)}
            ref={(node) => { cardRefs.current[index] = node }}
            tabIndex={-1}
            type="button"
          >
            <img
              alt={item.alt || ''}
              className="gallery-reel-carousel-image"
              draggable="false"
              height={item.thumbnail?.height}
              loading={item.thumbnail || index < 5 ? 'eager' : 'lazy'}
              src={item.thumbnail?.src || item.src}
              width={item.thumbnail?.width}
            />
            {item.video && !motionReduced && <video aria-hidden="true" className="gallery-reel-carousel-video" disablePictureInPicture loop muted playsInline poster={item.thumbnail?.src || item.src} preload="none" src={item.preview || item.video} />}
            <span aria-hidden="true" className="gallery-reel-carousel-card-control">{item.video ? <Play size={14} fill="currentColor" strokeWidth={0} /> : <Maximize2 size={13} strokeWidth={1.6} />}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
