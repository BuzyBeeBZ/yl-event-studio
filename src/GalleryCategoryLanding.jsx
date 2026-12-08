import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import GalleryReelCarousel from './GalleryReelCarousel.jsx'
import galleryEventMedia from './gallery-event-media.js'
import './gallery-category-landing.css'

const galleryDestination = { href: '/?page=gallery', route: 'gallery' }
const contactDestination = { href: '/?page=contact', route: 'contact' }
const homeDestination = { href: '/', route: 'home' }
const categoryDestination = (id) => ({ href: `/?page=gallery&category=${id}`, route: `gallery-category:${id}` })

const categoryCopy = {
  livestreams: {
    headline: ['Bring your brand', 'into the spotlight.'],
    description: 'Branded sets, thoughtful production, and space to connect. Explore the possibilities for your next live commerce experience.',
    note: ['Ready to accelerate', 'livestreaming sales'],
  },
  'corporate-events': {
    headline: ['Bring people together.', 'Make an impression.'],
    description: 'From the first welcome to the final toast, create a setting that brings your team, your clients, and your message together.',
    note: ['Make room', 'for connection'],
  },
  weddings: {
    headline: ['Your story,', 'beautifully celebrated.'],
    description: 'Flowers, finishing touches, and moments that feel like you. A closer look at the details that make a day your own.',
    note: ['A little magic', 'in every detail'],
  },
  'private-parties': {
    headline: ['Small details.', 'Unforgettable parties.'],
    description: 'A birthday, a milestone, or simply a reason to gather. Find a little inspiration for a celebration with your people.',
    note: ['Good moments.', 'Great memories.'],
  },
  exhibits: {
    headline: ['Give your ideas', 'a place to be seen.'],
    description: 'Considered displays, expressive details, and space to discover. Explore how a setting can bring your story into focus.',
    note: ['Let the details', 'do the talking'],
  },
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(preference.matches)
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])
  return reduced
}

export default function GalleryCategoryLanding({ collection, collections, onNavigate }) {
  const pageRef = useRef(null)
  const dialogRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const reducedMotion = useReducedMotion()
  const copy = categoryCopy[collection.id]
  const items = galleryEventMedia[collection.id] || []
  const hasVideos = items.some((item) => item.video)
  const onlyVideos = hasVideos && items.every((item) => item.video)
  const mediaName = onlyVideos ? 'videos' : hasVideos ? 'photos and videos' : 'photographs'
  const mediaItem = onlyVideos ? 'a video' : hasVideos ? 'a photo or video' : 'a photo'
  const selectedIndex = selectedItem ? items.indexOf(selectedItem) : -1
  const isViewerOpen = Boolean(selectedItem)

  useEffect(() => {
    if (reducedMotion) return undefined
    const animations = []
    const animate = (selector, frames, options) => {
      pageRef.current?.querySelectorAll(selector).forEach((element) => {
        animations.push(element.animate(frames, { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both', ...options }))
      })
    }
    animate('.gallery-landing-topbar', [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'translateY(0)' }], { delay: 40 })
    animate('.gallery-landing-badge', [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1)' }], { delay: 110 })
    animate('.gallery-landing-headline > span:first-child', [{ opacity: 0, transform: 'translateY(25px)', filter: 'blur(9px)' }, { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }], { delay: 170 })
    animate('.gallery-landing-headline > span:last-child', [{ opacity: 0, transform: 'translateY(25px)', filter: 'blur(9px)' }, { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }], { delay: 240 })
    animate('.gallery-landing-description', [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], { delay: 330 })
    animate('.gallery-landing-carousel', [{ opacity: 0, transform: 'translateY(35px)' }, { opacity: 1, transform: 'translateY(0)' }], { delay: 380, duration: 850 })
    animate('.gallery-landing-action', [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { delay: 550 })
    animate('.gallery-landing-note, .gallery-landing-footer', [{ opacity: 0 }, { opacity: 1 }], { delay: 750 })
    animate('.gallery-landing-drawing path', [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: 750, duration: 1100 })
    return () => animations.forEach((animation) => animation.cancel())
  }, [collection.id, reducedMotion])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!isViewerOpen || !dialog) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [isViewerOpen])

  const moveItem = (direction) => setSelectedItem(items[(selectedIndex + direction + items.length) % items.length])
  const closeViewer = () => setSelectedItem(null)
  const onViewerKeyDown = (event) => {
    if (event.target instanceof HTMLVideoElement) return
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    moveItem(event.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <main className="gallery-landing" data-category={collection.id} id="top" ref={pageRef}>
      <a className="gallery-landing-skip" href="#gallery-landing-photos">Skip to {mediaName}</a>
      <div className="gallery-landing-frame">
        <header className="gallery-landing-topbar">
          <a aria-label="YL Event Studio home" className="gallery-landing-brand" href={homeDestination.href} onClick={(event) => onNavigate?.(event, homeDestination)}>
            <img alt="" height="1302" src="/yl-event-studio-logo.png" width="1464" />
            <span>YL Event Studio</span>
          </a>
          <nav aria-label="Gallery collections" className="gallery-landing-navigation">
            {collections.map((item) => (
              <a aria-current={item.id === collection.id ? 'page' : undefined} href={categoryDestination(item.id).href} key={item.id} onClick={(event) => onNavigate?.(event, categoryDestination(item.id))}>{item.title}</a>
            ))}
          </nav>
          <a className="gallery-landing-back" href={galleryDestination.href} onClick={(event) => onNavigate?.(event, galleryDestination)}><ArrowLeft aria-hidden="true" size={15} />Back to Gallery</a>
        </header>

        <div className="gallery-landing-copy">
          <span className="gallery-landing-badge">{collection.title} collection</span>
          <h1 className="gallery-landing-headline"><span>{copy.headline[0]}</span><span>{copy.headline[1]}</span></h1>
          <p className="gallery-landing-description">{copy.description}</p>
        </div>

        <svg aria-hidden="true" className="gallery-landing-slashes gallery-landing-drawing" viewBox="0 0 40 50"><path d="M15 4 5 37 M33 11 22 45" pathLength="1" /></svg>
        <div aria-hidden="true" className="gallery-landing-side-note gallery-landing-note">
          <span>{copy.note[0]}<br />{copy.note[1]}</span>
          <svg className="gallery-landing-drawing" viewBox="0 0 170 175"><path d="M104 12C164 71 127 146 34 145M51 130l-19 15 21 12" pathLength="1" /></svg>
        </div>

        <div className="gallery-landing-carousel" id="gallery-landing-photos">
          <GalleryReelCarousel items={items} label={`${collection.title} ${mediaName}`} mediaName={mediaName} onOpen={setSelectedItem} paused={paused || isViewerOpen} reducedMotion={reducedMotion} />
        </div>

        <div className="gallery-landing-action">
          <a className="gallery-landing-cta" href={contactDestination.href} onClick={(event) => onNavigate?.(event, contactDestination)}>Plan your event<ArrowUpRight aria-hidden="true" size={18} /></a>
        </div>
        <div aria-hidden="true" className="gallery-landing-bottom-note gallery-landing-note"><span>Make it yours</span><svg className="gallery-landing-drawing" viewBox="0 0 120 55"><path d="M7 42C40 48 62 37 92 13M76 14l18-3-5 17" pathLength="1" /></svg></div>

        <footer className="gallery-landing-footer">
          <span className="gallery-landing-collection-index">Gallery / {collection.number}—{String(collections.length).padStart(2, '0')}</span>
          <p>Drag to explore <span aria-hidden="true">·</span> Select {mediaItem} for a closer look</p>
          <button aria-label={paused ? 'Resume gallery motion' : 'Pause gallery motion'} aria-pressed={paused} disabled={reducedMotion} onClick={() => setPaused((current) => !current)} type="button">{paused || reducedMotion ? <Play aria-hidden="true" size={14} /> : <Pause aria-hidden="true" size={14} />}<span>{reducedMotion ? 'Still gallery' : paused ? 'Resume motion' : 'Pause motion'}</span></button>
        </footer>
      </div>

      <dialog aria-labelledby="gallery-photo-title" className="gallery-landing-lightbox" onClick={(event) => { if (event.target === event.currentTarget) closeViewer() }} onClose={closeViewer} onKeyDown={onViewerKeyDown} ref={dialogRef}>
        {selectedItem && <div className="gallery-landing-lightbox-content">
          <header><div><span>{collection.title}</span><h2 id="gallery-photo-title">{selectedItem.label}</h2></div><button aria-label={hasVideos ? 'Close media viewer' : 'Close photograph'} onClick={closeViewer} type="button"><X aria-hidden="true" size={22} /></button></header>
          {selectedItem.video ? (
            <video aria-label={selectedItem.alt} autoPlay={!reducedMotion} controls key={selectedItem.video} muted playsInline poster={selectedItem.src} preload="metadata" src={selectedItem.video} />
          ) : (
            <img alt={selectedItem.alt} height="1200" src={selectedItem.src} width="1600" />
          )}
          <footer>
            <span>{String(selectedIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
            {selectedItem.photoPage && <a className="gallery-landing-photo-source" href={selectedItem.photoPage} rel="noreferrer" target="_blank">Photo: Pexels<ArrowUpRight aria-hidden="true" size={13} /></a>}
            <a href={contactDestination.href} onClick={(event) => onNavigate?.(event, contactDestination)}>Plan your event<ArrowRight aria-hidden="true" size={16} /></a>
            {items.length > 1 && <div><button aria-label={hasVideos ? 'Previous item' : 'Previous photograph'} onClick={() => moveItem(-1)} type="button"><ChevronLeft aria-hidden="true" size={20} /></button><button aria-label={hasVideos ? 'Next item' : 'Next photograph'} onClick={() => moveItem(1)} type="button"><ChevronRight aria-hidden="true" size={20} /></button></div>}
          </footer>
        </div>}
      </dialog>
    </main>
  )
}
