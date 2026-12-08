import { ArrowRight, Pause, Play } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import ContactDateField from './ContactDateField.jsx'
import GalleryCategoryLanding from './GalleryCategoryLanding.jsx'

const siteNavigation = [
  { label: 'Home', href: '/', route: 'home' },
  { label: 'Services', href: '/?page=services', route: 'services' },
  { label: 'Gallery', href: '/?page=gallery', route: 'gallery' },
  { label: 'About', href: '/?page=about', route: 'about' },
  { label: 'Contact', href: '/?page=contact', route: 'contact' },
]

const solutions = [
  {
    title: 'Private gatherings',
    description:
      'Weddings, showers, birthdays, and milestone celebrations in a setting that feels polished and personal.',
    detail: 'Celebrate',
    icon: '/celebrate-icon.png',
  },
  {
    title: 'Creative productions',
    description:
      'The studio adapts for live commerce, brand activations, product launches, workshops, and graphic designs.',
    detail: 'Create',
    icon: '/create-icon.png',
  },
  {
    title: 'Corporate events',
    description:
      'Bring teams and clients together for gala, conferences, summits, kickoffs, and celebrations beyond the boardroom.',
    detail: 'Connect',
    icon: '/connect-icon.png',
  },
]

const gallery = [
  {
    src: '/home-gather-beautifully.jpg',
    alt: 'An evening reception with pink floral centerpieces and gold chairs',
    label: 'Gather beautifully',
    className: 'md:col-span-7 md:row-span-2',
  },
  {
    src: '/home-set-the-mood.jpg',
    alt: 'A birthday celebration with pastel balloons and a pink floral backdrop',
    label: 'Set the mood',
    className: 'md:col-span-5',
  },
  {
    src: '/home-make-it-yours.jpg',
    alt: 'A branded live commerce set with a camera, greenery, and product displays',
    label: 'Make it yours',
    className: 'md:col-span-5',
  },
]

function Logo({
  className = 'h-7 w-7',
  preserveTransparency = false,
  src = '/yl-event-studio-logo.png',
}) {
  return (
    <img
      alt="YL Event Studio logo"
      className={`${className} shrink-0 object-contain ${preserveTransparency ? '' : 'mix-blend-multiply'}`}
      decoding="async"
      height="1302"
      role="img"
      src={src}
      width="1464"
    />
  )
}

function SiteHeader({ page = 'home', onNavigate }) {
  const [visualRoute, setVisualRoute] = useState(page)
  const indicatorRef = useRef(null)
  const linksRef = useRef(null)
  const linkRefs = useRef(new Map())
  const navigationTimerRef = useRef(null)
  const hasSyncedIndicatorRef = useRef(false)

  const syncIndicator = () => {
    const indicator = indicatorRef.current
    const link = linkRefs.current.get(visualRoute)

    if (!indicator || !link) return

    const isDesktop = window.matchMedia('(min-width: 640px)').matches
    const maximumCapsuleWidth = isDesktop ? 72 : 64
    const minimumCapsuleWidth = isDesktop ? 56 : 48
    const capsuleWidth = Math.min(maximumCapsuleWidth, Math.max(minimumCapsuleWidth, link.offsetWidth))
    const centeredOffset = link.offsetLeft + ((link.offsetWidth - capsuleWidth) / 2)
    const maximumOffset = Math.max(0, linksRef.current.offsetWidth - capsuleWidth)
    const constrainedOffset = Math.min(Math.max(centeredOffset, 0), maximumOffset)
    const isInitialSync = !hasSyncedIndicatorRef.current

    if (isInitialSync) indicator.style.transition = 'none'

    indicator.style.width = `${capsuleWidth}px`
    indicator.style.transform = `translate3d(${constrainedOffset}px, -50%, 0) scaleX(1)`
    indicator.style.opacity = '1'

    if (isInitialSync) {
      hasSyncedIndicatorRef.current = true
      void indicator.offsetWidth
      indicator.style.removeProperty('transition')
    }
  }

  useLayoutEffect(() => {
    setVisualRoute(page)
  }, [page])

  useLayoutEffect(syncIndicator, [visualRoute])

  useEffect(() => {
    const links = linksRef.current
    if (!links) return undefined

    const observer = new ResizeObserver(syncIndicator)
    const frame = window.requestAnimationFrame(syncIndicator)
    observer.observe(links)
    if (indicatorRef.current) observer.observe(indicatorRef.current)
    document.fonts?.ready.then(syncIndicator)

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [visualRoute])

  useEffect(() => () => window.clearTimeout(navigationTimerRef.current), [])

  const handleLinkClick = (event, item) => {
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || item.route === page) {
      onNavigate?.(event, item)
      return
    }

    event.preventDefault()
    window.clearTimeout(navigationTimerRef.current)
    setVisualRoute(item.route)
    navigationTimerRef.current = window.setTimeout(() => onNavigate?.(null, item), 430)
  }

  return (
    <header className="site-header fixed left-1/2 z-50 w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 sm:max-w-[calc(100vw-2rem)]">
      <nav
        aria-label="Main navigation"
        className="liquid-nav flex items-center gap-1 rounded-full px-1.5 py-1 sm:gap-2 sm:px-2"
      >
        <a
          aria-label="YL Event Studio home"
          className="relative z-10 flex min-h-11 min-w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 focus-visible:ring-offset-2 active:scale-95"
          href="/"
          onClick={(event) => handleLinkClick(event, siteNavigation[0])}
        >
          <Logo
            className="h-9 w-9"
            preserveTransparency
            src="/yl-event-studio-logo.png"
          />
        </a>

        <div className="relative z-10 flex items-center gap-0.5 sm:gap-1" ref={linksRef}>
          <span
            aria-hidden="true"
            className="nav-active-pill absolute left-0 top-1/2 -z-10 h-8 w-16 rounded-full sm:h-9 sm:w-[72px]"
            ref={indicatorRef}
            style={{ viewTransitionName: 'nav-active-pill' }}
          />
          {siteNavigation.map((item) => {
            const isCurrent = item.route === page
            const isVisuallyCurrent = item.route === visualRoute

            return (
              <a
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative isolate flex min-h-11 min-w-12 items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[9px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50 active:bg-paper/50 sm:min-w-0 sm:px-2.5 sm:text-sm ${
                  isVisuallyCurrent ? 'text-ink' : 'text-ink/75 hover:bg-paper/35 hover:text-ink'
                }`}
                href={item.href}
                key={item.route}
                onClick={(event) => handleLinkClick(event, item)}
                ref={(node) => {
                  if (node) linkRefs.current.set(item.route, node)
                  else linkRefs.current.delete(item.route)
                }}
              >
                <span className="relative z-10">{item.label}</span>
              </a>
            )
          })}
        </div>
      </nav>
    </header>
  )
}

function SiteFooter({ page = 'home' }) {
  const isHomePage = page === 'home'

  return (
    <footer className="bg-paper px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-8 border-t border-ink/10 pt-8 md:grid-cols-2 md:items-start">
        <a
          aria-label="YL Event Studio home"
          className="flex min-h-11 w-fit items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 focus-visible:ring-offset-4"
          href={isHomePage ? '#top' : '/'}
        >
          <img
            alt="YL Event Studio"
            className="h-auto w-48 max-w-full object-contain sm:w-56"
            decoding="async"
            height="438"
            src="/yl-event-studio-footer-logo.png"
            width="1464"
          />
        </a>
        <div className="space-y-3 text-sm text-ink/55 md:text-right">
          <p>
            <span className="font-medium text-ink/75">Follow us:</span>{' '}
            <a className="underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink" href="https://www.instagram.com/yl.eventstudio/" rel="noreferrer" target="_blank">Instagram</a>
            <span aria-hidden="true"> · </span>
            <a className="underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink" href="https://xhslink.cn/o/AWMwIrMCkhX" rel="noreferrer" target="_blank">RedNote</a>
            <span aria-hidden="true"> · </span>
            <a className="underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink" href="https://www.tiktok.com/@yl.eventstudio?_r=1&_t=ZT-98tcn0xewAA" rel="noreferrer" target="_blank">TikTok</a>
          </p>
          <p>
            <span className="font-medium text-ink/75">Language:</span> English <span aria-hidden="true">·</span> Chinese
          </p>
          <p className="text-xs text-ink/45">© 2026 YL Event Studio Inc, All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  )
}

function AboutPage({ onNavigate }) {
  const culturePrinciples = [
    {
      label: 'Passionate',
      text: 'A diverse collection of thinkers, doers, makers, and planners who believe in the transformative power of human engagement.',
    },
    {
      label: 'Collaborative',
      text: 'We are always better together, creating trust-based relationships within our teams, clients, and partners to create something bigger than the sum of its parts.',
    },
    {
      label: 'Fearless',
      text: 'Innovative approaches and audacious thinking ensures we are defining the industry standards in every aspect of what we do. Make No Small Plans, indeed.',
    },
  ]

  const leadershipApproach = [
    ['Creative direction', 'A clear point of view that protects the idea from first conversation to final detail.'],
    ['Event operations', 'Experienced oversight that keeps timelines, partners, and spaces moving together.'],
    ['Client partnership', 'Direct, thoughtful communication designed to make ambitious events feel manageable.'],
  ]

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content" className="overflow-hidden bg-paper">
        <section id="top" className="about-hero relative min-h-[100svh] overflow-hidden px-5 sm:px-8 lg:px-12">
          <div className="about-surface absolute inset-0" aria-hidden="true" />
          <SiteHeader onNavigate={onNavigate} page="about" />

          <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-7xl items-center gap-12 pb-20 pt-32 lg:grid-cols-12 lg:gap-14 xl:gap-16">
            <div className="lg:col-span-7">
              <p className="section-label">About YL Event Studio</p>
              <h1 className="mt-6 font-['Instrument_Serif'] text-[clamp(3.25rem,7.2vw,7.25rem)] leading-[0.88] tracking-[-0.035em] text-ink">
                <span className="block">Experience,</span>
                <span className="mt-2 block sm:mt-3">Excellence.</span>
              </h1>
              <p className="mt-8 max-w-xl text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
                We strive for excellence in everything we create, design, and deliver. Learn
                more about how we continue to build upon our legacy through our culture and
                leadership.
              </p>
              <a
                className="mt-8 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/65 transition-colors hover:text-ink focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50"
                href="#legacy"
              >
                Explore our legacy
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            <figure className="about-image-frame relative min-h-[420px] overflow-hidden rounded-[2.5rem] lg:col-span-5 lg:h-[70vh] lg:max-h-[760px]">
              <img
                alt="An elegant event table prepared with considered details"
                className="absolute inset-0 h-full w-full object-cover"
                fetchPriority="high"
                height="1200"
                sizes="(min-width: 1024px) 40vw, calc(100vw - 40px)"
                src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=88"
                srcSet="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=84 800w, https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=88 1400w"
                width="1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-paper/10" aria-hidden="true" />
              <figcaption className="about-glass absolute bottom-5 left-5 right-5 flex items-end justify-between gap-5 rounded-[1.5rem] px-5 py-4 backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6 sm:px-6 sm:py-5">
                <span className="font-['Instrument_Serif'] text-6xl leading-none text-paper">10+</span>
                <span className="max-w-36 text-right text-xs font-semibold uppercase leading-5 tracking-[0.16em] text-paper/85">
                  Years of event industry experience
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="legacy" className="about-surface page-content scroll-mt-20 px-5 py-20 text-ink sm:px-8 sm:py-28 lg:px-12 lg:py-36">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ink/70">Our legacy</p>
              <p className="mt-8 font-['Instrument_Serif'] text-[8rem] leading-[0.7] tracking-tight sm:text-[11rem]">
                10+
              </p>
              <p className="mt-7 max-w-xs text-sm uppercase leading-6 tracking-[0.16em] text-ink/70">
                Years learning what turns a room into an experience
              </p>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <h2 className="font-['Instrument_Serif'] text-5xl leading-[0.92] tracking-tight sm:text-6xl lg:text-7xl">
                Craft is our culture.
                <span className="block">Care is our standard.</span>
              </h2>
              <p className="mt-8 max-w-2xl text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
                For more than ten years, YL Event Studio has brought creative direction,
                event operations, and hospitality together under one roof. We build every
                experience around clarity, calm, and the confidence that every detail has
                been considered.
              </p>
            </div>
          </div>
        </section>

        <section id="culture" className="scroll-mt-20 bg-paper px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-5xl">
              <p className="section-label">Our culture</p>
              <h2 className="mt-4 font-['Instrument_Serif'] text-5xl leading-[0.94] tracking-tight sm:text-6xl lg:text-7xl">
                Excellence is not a finish line.
                <span className="block">It is how we work.</span>
              </h2>
            </div>

            <div className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20">
              {culturePrinciples.map((principle) => (
                <article className="liquid-card flex min-h-[300px] flex-col justify-start rounded-[2.25rem] p-7 sm:p-8" key={principle.label}>
                  <h3 className="font-['Instrument_Serif'] text-4xl leading-none tracking-tight">
                    {principle.label}
                  </h3>
                  <p className="mt-5 text-base leading-7 text-ink/65">{principle.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div className="about-surface page-content">
          <section id="leadership" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
            <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
              <figure className="relative min-h-[480px] overflow-hidden rounded-[2.5rem] lg:col-span-5 lg:min-h-[680px]">
                <img
                  alt="A pastel floral arch and a gold candelabra overlooking the water"
                  className="absolute inset-0 h-full w-full object-cover object-[center_60%]"
                  height="2160"
                  loading="lazy"
                  src="/about-leadership-floral-arch.jpg"
                  width="1440"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" aria-hidden="true" />
              </figure>

              <div className="lg:col-span-7">
                <p className="section-label">Our leadership</p>
                <h2 className="mt-4 max-w-3xl font-['Instrument_Serif'] text-5xl leading-[0.94] tracking-tight sm:text-6xl lg:text-7xl">
                  Leadership that stays
                  <span className="block">close to the work.</span>
                </h2>
                <p className="mt-7 max-w-2xl text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
                  Our approach is collaborative and hands-on. Strategy, creativity, and delivery
                  stay connected so decisions remain clear and the final experience feels whole.
                </p>

                <div className="mt-10 border-t border-ink/15">
                  {leadershipApproach.map(([title, description]) => (
                    <div className="grid gap-3 border-b border-ink/15 py-6 sm:grid-cols-[0.85fr_1.4fr] sm:gap-8" key={title}>
                      <h3 className="font-['Instrument_Serif'] text-3xl leading-none">{title}</h3>
                      <p className="text-sm leading-6 text-ink/65 sm:text-base sm:leading-7">{description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section id="contact" className="scroll-mt-20 px-4 py-4 sm:px-6 sm:py-6">
            <div className="about-surface relative mx-auto flex min-h-[620px] max-w-[1500px] items-center justify-center overflow-hidden rounded-[2.5rem] px-5 py-20 text-center ring-1 ring-inset ring-ink/10">
              <div className="relative z-10 flex max-w-4xl flex-col items-center">
                <p className="section-label">Create with experience</p>
                <h2 className="mt-5 font-['Instrument_Serif'] text-5xl leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
                  Your vision deserves
                  <span className="block">an experienced hand.</span>
                </h2>
                <p className="mt-6 max-w-xl text-base leading-7 text-ink/70">
                  Tell us what you are planning, and we will help shape the path from first idea
                  to final guest experience.
                </p>
                <a
                  className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-7 py-3.5 text-sm font-semibold text-paper shadow-[0_10px_30px_rgba(42,51,1,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(42,51,1,0.30)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:scale-[0.98] motion-reduce:hover:translate-y-0"
                  href="mailto:hello@yleventstudio.com?subject=Event%20inquiry"
                >
                  Start an inquiry
                  <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </section>
        </div>

        <SiteFooter page="about" />
      </main>
    </>
  )
}

const galleryCollections = [
  {
    id: 'livestreams',
    title: 'Live Commerce',
    number: '01',
    description: 'Broadcast-ready environments for conversations, launches, performances, and content that needs to feel alive on every screen.',
    src: 'https://images.unsplash.com/photo-1768222935380-0a3a76fbb42e?auto=format&fit=crop&w=1800&q=88',
    srcSet: 'https://images.unsplash.com/photo-1768222935380-0a3a76fbb42e?auto=format&fit=crop&w=900&q=82 900w, https://images.unsplash.com/photo-1768222935380-0a3a76fbb42e?auto=format&fit=crop&w=1800&q=88 1800w',
    alt: 'A professional live commerce control room with a multiview production monitor',
    cover: {
      src: '/gallery-live-commerce-cover.jpg',
      alt: 'A Nescafé live commerce set with illuminated shelves, coffee products, and greenery',
      objectPosition: '56% center',
    },
    className: 'md:col-span-7 md:min-h-[660px]',
  },
  {
    id: 'corporate-events',
    title: 'Corporate events',
    number: '02',
    description: 'Galas, conferences, summits, and kickoffs shaped around the energy of your team and the ambition of your message.',
    src: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=88',
    srcSet: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=82 800w, https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=88 1600w',
    alt: 'A large corporate event with immersive stage lighting',
    cover: {
      src: '/gallery-events/display-coral-florals.jpg',
      alt: 'Coral roses and greenery beside printed event materials on a display table',
      objectPosition: '58% 76%',
    },
    className: 'md:col-span-5 md:min-h-[660px]',
  },
  {
    id: 'exhibits',
    title: 'Exhibits',
    number: '03',
    description: 'Flexible footprints for showcases, installations, product stories, and environments built to invite discovery.',
    src: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1800&q=88',
    srcSet: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=82 900w, https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1800&q=88 1800w',
    alt: 'Guests exploring a large experiential event environment',
    cover: {
      src: '/gallery-exhibits-cover.jpg',
      alt: 'The SEG Solar grand opening display framed by red, white, and blue balloons',
      objectPosition: 'center 60%',
    },
    className: 'md:col-span-12 md:min-h-[560px]',
  },
  {
    id: 'weddings',
    title: 'Weddings',
    number: '04',
    description: 'Personal celebrations with room for every tradition, toast, detail, and unforgettable entrance.',
    src: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=88',
    srcSet: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=82 800w, https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=88 1600w',
    alt: 'An elegant wedding reception prepared for guests',
    cover: {
      src: '/gallery-weddings-cover.jpg',
      alt: 'A candlelit wedding table with pink flowers and blurred city lights in the background',
      objectPosition: 'center 80%',
    },
    className: 'md:col-span-5 md:min-h-[620px]',
  },
  {
    id: 'private-parties',
    title: 'Private parties',
    number: '05',
    description: 'Birthdays, showers, dinners, and milestone moments shaped around the people at the center of them.',
    src: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1800&q=88',
    srcSet: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=82 900w, https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1800&q=88 1800w',
    alt: 'A private party with colorful balloons and celebration details',
    cover: {
      src: '/gallery-private-parties-cover.jpg',
      alt: 'A birthday backdrop with pink and white balloons, flowers, and an illuminated Happy Birthday sign',
      objectPosition: '58% center',
    },
    className: 'md:col-span-7 md:min-h-[620px]',
  },
]

const serviceOfferings = [
  {
    id: 'livestreams',
    title: 'Live Commerce',
    eyebrow: 'Livestreams, fully staged.',
    description: 'Turn TikTok Shop, Whatnot, and Amazon Live sessions into engaging shopping experiences. We design the branded set, product flow, booth, and technical setup so hosts can present confidently and audiences can discover, connect, and shop in real time.',
    features: ['Brand Design', 'Live Commerce Design', 'Booth Decoration', 'Equipment'],
    src: '/services-live-commerce.jpg',
    alt: 'A branded live commerce product display with illuminated shelves and orange walls',
  },
  {
    id: 'corporate-events',
    title: 'Corporate events',
    eyebrow: 'Bring the room together',
    description: 'Host conferences, galas, summits, kickoffs, and client programs in a setting that adapts to the message. We shape guest flow, presentation zones, and atmosphere around the way your team needs to connect.',
    features: ['Galas and awards', 'Conferences and summits', 'Team kickoffs'],
    src: '/services-corporate-events.jpg',
    alt: 'A catered event buffet with appetizers, drinks, and a pink Top Seller sign',
  },
  {
    id: 'exhibits',
    title: 'Exhibits',
    eyebrow: 'Give ideas a footprint',
    description: 'Turn the studio into a showcase, installation, or product environment that invites people to explore. Flexible indoor and outdoor areas make room for installations, demonstrations, and layered brand stories.',
    features: ['Flexible floor plans', 'Installations', 'Showcases', 'Booth setup'],
    src: '/services-exhibits.jpg',
    alt: 'An indoor grand opening stage with blue lighting, large screens, and event signage',
  },
  {
    id: 'weddings',
    title: 'Weddings',
    eyebrow: 'Make the day your own',
    description: 'Build a celebration around your traditions, your people, and the way you want the day to feel. The studio can shift from ceremony to reception while keeping every transition thoughtful and welcoming.',
    features: ['Wedding Planner', 'Wedding design', 'Venue booking', 'Venue decoration', 'Vendor coordination', 'Ceremony planning'],
    src: '/services-weddings.jpg',
    alt: 'Wedding rings, vow books, bridal shoes, and colorful flowers on lace',
  },
  {
    id: 'private-parties',
    title: 'Private parties',
    eyebrow: 'Celebrate in your language',
    description: 'From birthdays and showers to intimate dinners and milestone celebrations, every gathering starts with the guest of honor. We provide a versatile setting and the freedom to make it personal.',
    features: ['Birthday and showers', 'Graduations', 'Anniversary', 'Private dining'],
    src: '/services-private-parties.jpg',
    alt: 'A blue and white balloon arrangement framing a cake and dessert display',
  },
]

const offeringOrder = [
  'livestreams',
  'corporate-events',
  'weddings',
  'private-parties',
  'exhibits',
]

const orderedServiceOfferings = offeringOrder.map((id) => (
  serviceOfferings.find((service) => service.id === id)
))

const orderedGalleryCollections = offeringOrder.map((id, index) => ({
  ...galleryCollections.find((collection) => collection.id === id),
  number: String(index + 1).padStart(2, '0'),
}))

function HeroImageCaption({ children }) {
  return (
    <figcaption className="hero-image-caption absolute bottom-5 left-5 right-5 rounded-[1.5rem] px-5 py-4 text-sm leading-6 text-paper/85 backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6 sm:px-6">
      {children}
    </figcaption>
  )
}

function ServicesPage({ onNavigate }) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content" className="overflow-hidden bg-paper">
        <section id="top" className="services-surface relative min-h-[100svh] overflow-hidden px-5 sm:px-8 lg:px-12">
          <SiteHeader onNavigate={onNavigate} page="services" />

          <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col pb-6 pt-28 sm:pb-8 sm:pt-32">
            <div className="grid flex-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7 lg:pb-8">
                <p className="section-label">Services at YL Event Studio</p>
                <h1 className="mt-5 max-w-5xl font-['Instrument_Serif'] text-[clamp(3.4rem,6.8vw,7.25rem)] leading-[0.86] tracking-[-0.035em] text-ink">
                  Every format,
                  <span className="block">fully considered.</span>
                </h1>
                <p className="mt-7 max-w-2xl text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
                  <span className="block">From live commerce to celebration, we shape the space,</span>
                  <span className="block">production, and guest experience around the way</span>
                  <span className="block">your event needs to work and achieve.</span>
                </p>
              </div>

              <figure className="services-image-frame relative min-h-[360px] overflow-hidden rounded-[2.5rem] sm:min-h-[480px] lg:col-span-5 lg:h-[70vh] lg:max-h-[760px]">
                <img
                  alt="Yellow roses and blue flowers arranged on an event table"
                  className="absolute inset-0 h-full w-full object-cover"
                  fetchPriority="high"
                  height="2048"
                  sizes="(min-width: 1024px) 40vw, calc(100vw - 40px)"
                  src="/services-floral-hero.jpg"
                  width="1365"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-paper/10" aria-hidden="true" />
                <HeroImageCaption>
                  One adaptable studio. Five ways to make an impact.
                </HeroImageCaption>
              </figure>
            </div>

            <nav aria-label="Service categories" className="gallery-category-rail mt-6 overflow-x-auto rounded-full p-1.5 sm:mt-8">
              <div className="flex min-w-max items-center gap-1 md:w-full md:min-w-full md:justify-center">
                {orderedServiceOfferings.map((service) => (
                  <a
                    className="flex min-h-11 items-center rounded-full px-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink/70 transition-colors duration-200 hover:bg-paper/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50 sm:px-5"
                    href={`#${service.id}`}
                    key={service.id}
                  >
                    {service.title}
                  </a>
                ))}
              </div>
            </nav>
          </div>
        </section>

        <div className="services-surface page-content">
          <section className="px-5 py-20 text-ink selection:bg-ink selection:text-paper sm:px-8 sm:py-28 lg:px-12 lg:py-32">
            <div className="mx-auto max-w-7xl border-t border-ink/15">
              {orderedServiceOfferings.map((service, index) => (
                <article
                  className="service-brief grid scroll-mt-24 gap-8 border-b border-ink/15 py-14 lg:grid-cols-12 lg:items-center lg:gap-14 lg:py-20"
                  id={service.id}
                  key={service.id}
                >
                  <figure className={`services-image-frame relative min-h-[360px] overflow-hidden rounded-[2rem] sm:min-h-[460px] lg:col-span-6 lg:min-h-[540px] ${index % 2 ? 'lg:order-2' : ''}`}>
                    <img
                      alt={service.alt}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.025] motion-reduce:transition-none"
                      height="1000"
                      loading="lazy"
                      sizes="(min-width: 1024px) 50vw, calc(100vw - 40px)"
                      src={service.src}
                      width="1400"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/35 via-transparent to-paper/5" aria-hidden="true" />
                  </figure>

                  <div className={`lg:col-span-6 ${index % 2 ? 'lg:order-1 lg:pr-8' : 'lg:pl-8'}`}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/70">{service.eyebrow}</p>
                    <h2 className="mt-5 font-['Instrument_Serif'] text-5xl leading-[0.9] tracking-tight sm:text-6xl lg:text-7xl">
                      {service.title}
                    </h2>
                    <p className="mt-7 max-w-xl text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
                      {service.description}
                    </p>
                    <ul className="mt-9 flex flex-wrap gap-2.5" aria-label={`${service.title} capabilities`}>
                      {service.features.map((feature) => (
                        <li className="rounded-full border border-ink/15 bg-paper/60 px-4 py-2 text-sm text-ink/80 backdrop-blur-sm" key={feature}>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="px-4 py-4 sm:px-6 sm:py-6">
            <div className="services-surface relative mx-auto flex min-h-[560px] max-w-[1500px] items-center justify-center overflow-hidden rounded-[2.5rem] px-5 py-20 text-center ring-1 ring-inset ring-ink/10">
              <div className="relative z-10 flex max-w-4xl flex-col items-center">
                <p className="section-label">Start with the format</p>
                <h2 className="mt-5 font-['Instrument_Serif'] text-5xl leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
                  Then make it
                  <span className="block">entirely yours.</span>
                </h2>
                <a
                  className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-7 py-3.5 text-sm font-semibold text-paper shadow-[0_10px_30px_rgba(42,51,1,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(42,51,1,0.30)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:scale-[0.98] motion-reduce:hover:translate-y-0"
                  href="/?page=contact"
                >
                  Plan your event
                  <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </section>
        </div>

        <SiteFooter page="services" />
      </main>
    </>
  )
}

function GalleryPage({ onNavigate }) {
  const collectionDestination = (collection) => ({
    href: `/?page=gallery&category=${collection.id}`,
    route: `gallery-category:${collection.id}`,
  })

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content" className="overflow-hidden bg-paper">
        <section id="top" className="gallery-surface relative min-h-[100svh] overflow-hidden px-5 sm:px-8 lg:px-12">
          <SiteHeader onNavigate={onNavigate} page="gallery" />

          <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col pb-6 pt-28 sm:pb-8 sm:pt-32">
            <div className="grid flex-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7 lg:pb-10">
                <p className="section-label">The YL Event Studio gallery</p>
                <h1 className="mt-5 max-w-5xl font-['Instrument_Serif'] text-[clamp(3rem,6.3vw,6.75rem)] leading-[0.86] tracking-[-0.035em] text-ink">
                  Every format.
                  <span className="block">One extraordinary experience.</span>
                </h1>
                <p className="mt-6 max-w-2xl text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
                  See how EXPERIENCE EVERYTHING is anything but ordinary
                  <span className="block">with YL Event Studio.</span>
                </p>
              </div>
              <figure className="about-image-frame relative min-h-[340px] overflow-hidden rounded-[2.5rem] sm:min-h-[460px] lg:col-span-5 lg:h-[70vh] lg:max-h-[760px]">
                <img
                  alt="Pink flowers and greenery on white marquee lettering against a blue sky"
                  className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
                  fetchPriority="high"
                  height="1920"
                  src="/gallery-floral-hero.jpg"
                  width="1280"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-paper/10" aria-hidden="true" />
                <HeroImageCaption>Explore the details that bring each event to life.</HeroImageCaption>
              </figure>
            </div>

            <nav aria-label="Gallery categories" className="gallery-category-rail mt-6 overflow-x-auto rounded-full p-1.5 sm:mt-8">
              <div className="flex min-w-max items-center gap-1 md:w-full md:min-w-full md:justify-center">
                {orderedGalleryCollections.map((collection) => (
                  <a
                    className="flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink/70 transition-colors duration-200 hover:bg-paper/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50 sm:px-5"
                    href={collectionDestination(collection).href}
                    key={collection.id}
                    onClick={(event) => onNavigate?.(event, collectionDestination(collection))}
                  >
                    <span className="text-ink/40" aria-hidden="true">{collection.number}</span>
                    {collection.title}
                  </a>
                ))}
              </div>
            </nav>
          </div>
        </section>

        <div className="gallery-surface page-content">
          <section className="px-5 py-20 selection:bg-ink selection:text-paper sm:px-8 sm:py-28 lg:px-12 lg:py-32">
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-5 md:grid-cols-12 md:gap-6">
                {orderedGalleryCollections.map(({ cover, ...collection }) => (
                  <a
                    aria-label={`Explore ${collection.title}`}
                    className={`gallery-collection group relative isolate flex min-h-[520px] scroll-mt-28 flex-col justify-between overflow-hidden rounded-[2.25rem] p-6 text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper sm:p-8 ${collection.className}`}
                    href={collectionDestination(collection).href}
                    id={collection.id}
                    key={collection.id}
                    onClick={(event) => onNavigate?.(event, collectionDestination(collection))}
                  >
                    <img
                      alt={cover?.alt ?? collection.alt}
                      className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                      height="1200"
                      loading="lazy"
                      sizes="(min-width: 768px) 58vw, calc(100vw - 40px)"
                      src={cover?.src ?? collection.src}
                      srcSet={cover ? undefined : collection.srcSet}
                      style={cover && { objectPosition: cover.objectPosition }}
                      width="1600"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-b from-charcoal/25 via-transparent to-charcoal/85" aria-hidden="true" />
                    <span className="w-fit rounded-full border border-paper/80 bg-paper/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink backdrop-blur-md">
                      Collection {collection.number}
                    </span>
                    <div className="max-w-2xl">
                      <h2 className="font-['Instrument_Serif'] text-5xl leading-none tracking-tight sm:text-6xl">
                        {collection.title}
                      </h2>
                      <p className="mt-4 max-w-xl text-sm leading-6 text-paper/90 sm:text-base sm:leading-7">
                        {collection.description}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section id="contact" className="scroll-mt-20 px-4 py-4 sm:px-6 sm:py-6">
            <div className="gallery-surface relative mx-auto flex min-h-[620px] max-w-[1500px] items-center justify-center overflow-hidden rounded-[2.5rem] px-5 py-20 text-center ring-1 ring-inset ring-ink/10">
              <div className="relative z-10 flex max-w-4xl flex-col items-center">
                <p className="section-label">Add your story</p>
                <h2 className="mt-5 font-['Instrument_Serif'] text-5xl leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
                  What will the room
                  <span className="block">become for you?</span>
                </h2>
                <p className="mt-6 max-w-xl text-base leading-7 text-ink/70">
                  Tell us the occasion, the guest count, and the feeling you want to create. We
                  will help shape the space around it.
                </p>
                <a
                  className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-7 py-3.5 text-sm font-semibold text-paper shadow-[0_10px_30px_rgba(42,51,1,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(42,51,1,0.30)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:scale-[0.98] motion-reduce:hover:translate-y-0"
                  href="mailto:hello@yleventstudio.com?subject=Gallery%20inquiry"
                >
                  Start an inquiry
                  <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </section>
        </div>

        <SiteFooter page="gallery" />
      </main>
    </>
  )
}

function ContactVideo() {
  const videoRef = useRef(null)
  const [isMuted, setIsMuted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    let active = true

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.play().catch((error) => {
        if (!active || error.name !== 'NotAllowedError') return
        video.muted = true
        video.play().catch(() => {})
      })
    }

    return () => {
      active = false
      video.pause()
    }
  }, [])

  function togglePlayback() {
    const video = videoRef.current
    if (video.paused) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  function toggleSound() {
    const video = videoRef.current
    video.muted = !video.muted
  }

  return (
    <figure className="contact-image-frame relative aspect-[9/16] w-full max-w-[27.5rem] self-center justify-self-center overflow-hidden rounded-[2.5rem] bg-ink lg:col-span-5 lg:justify-self-end">
      <video
        aria-label="Wedding highlights"
        className="absolute inset-0 h-full w-full object-cover"
        loop
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onVolumeChange={(event) => setIsMuted(event.currentTarget.muted)}
        playsInline
        preload="auto"
        ref={videoRef}
        src="/contact-wedding.mp4"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-paper/10" aria-hidden="true" />
      <div className="contact-video-controls absolute bottom-5 right-5 flex gap-2">
        <button aria-label={isPlaying ? 'Pause video' : 'Play video'} onClick={togglePlayback} type="button">
          {isPlaying ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}
        </button>
        <button aria-label={isMuted ? 'Unmute video' : 'Mute video'} onClick={toggleSound} type="button">
          <img alt="" height="20" src={isMuted ? '/contact-video-mute.svg' : '/contact-video-unmute.svg'} width="20" />
        </button>
      </div>
    </figure>
  )
}

function ContactPage({ onNavigate }) {
  const [formStatus, setFormStatus] = useState({ state: 'idle', message: '' })

  async function handleContactSubmit(event) {
    event.preventDefault()

    const form = event.currentTarget

    if (!form.reportValidity()) return

    setFormStatus({ state: 'submitting', message: 'Sending your inquiry…' })

    try {
      const formData = new FormData(form)
      const response = await fetch('https://formsubmit.co/ajax/hello@yleventstudio.com', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      })

      const result = await response.json().catch(() => null)

      if (!response.ok || result?.success === false || result?.success === 'false') {
        throw new Error(result?.message || 'The inquiry could not be sent.')
      }

      form.reset()
      setFormStatus({
        state: 'success',
        message: 'Thank you. Your inquiry has been sent to YL Event Studio.',
      })
    } catch {
      setFormStatus({
        state: 'error',
        message: 'We couldn’t send your inquiry.',
      })
    }
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content" className="contact-page min-h-screen overflow-hidden bg-paper">
        <section id="top" className="contact-hero relative min-h-[100svh] px-5 pb-10 pt-28 sm:px-8 sm:pb-14 sm:pt-32 lg:px-12 lg:pb-16">
          <SiteHeader onNavigate={onNavigate} page="contact" />

          <div className="relative z-10 mx-auto grid min-h-[calc(100svh-9rem)] max-w-7xl gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-14">
            <div className="flex flex-col justify-center py-8 lg:col-span-7 lg:py-12">
              <p className="section-label">Plan your event</p>
              <h1 className="mt-4 font-['Instrument_Serif'] text-[clamp(2.75rem,5vw,5rem)] uppercase leading-[0.9] tracking-[-0.035em] text-ink">
                Contact us
              </h1>

              <form
                action="https://formsubmit.co/hello@yleventstudio.com"
                className="contact-form mt-12 grid gap-x-6 gap-y-8 sm:grid-cols-2"
                method="post"
                onSubmit={handleContactSubmit}
              >
                <input name="_subject" type="hidden" value="New YL Event Studio inquiry" />
                <input name="_template" type="hidden" value="table" />
                <input name="_captcha" type="hidden" value="false" />
                <input
                  aria-hidden="true"
                  autoComplete="off"
                  className="hidden"
                  name="_honey"
                  tabIndex="-1"
                  type="text"
                />

                <label className="contact-field sm:col-span-2">
                  <span>Name</span>
                  <input autoComplete="name" name="name" required type="text" />
                </label>

                <label className="contact-field sm:col-span-2">
                  <span>Email</span>
                  <input autoComplete="email" name="email" required type="email" />
                </label>

                <label className="contact-field">
                  <span>Event Type</span>
                  <select autoComplete="off" defaultValue="" name="event_type" required>
                    <option disabled value="">Select an option</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Private Party">Private Party</option>
                    <option value="Corporate Event">Corporate Event</option>
                    <option value="Live Commerce">Live Commerce</option>
                  </select>
                </label>

                <ContactDateField />

                <label className="contact-field sm:col-span-2">
                  <span>Message</span>
                  <textarea name="message" required rows="4" />
                </label>

                <div className="flex flex-col items-start gap-4 sm:col-span-2">
                  <button
                    className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-ink px-7 py-3.5 text-sm font-semibold text-paper shadow-[0_12px_30px_rgba(42,51,1,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(42,51,1,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/50 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:hover:translate-y-0"
                    disabled={formStatus.state === 'submitting'}
                    type="submit"
                  >
                    {formStatus.state === 'submitting' ? 'Sending…' : 'Send inquiry'}
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none" strokeWidth={1.75} />
                  </button>

                  {formStatus.message && (
                    <p
                      aria-live="polite"
                      className={`contact-form-status ${formStatus.state === 'error' ? 'is-error' : ''}`}
                      role="status"
                    >
                      {formStatus.message}
                      {formStatus.state === 'error' && (
                        <>{' '}<a href="mailto:hello@yleventstudio.com">Email hello@yleventstudio.com directly</a>.</>
                      )}
                    </p>
                  )}
                </div>
              </form>
            </div>

            <ContactVideo />
          </div>
        </section>

        <SiteFooter page="contact" />
      </main>
    </>
  )
}

function getRouteFromLocation() {
  const params = new URLSearchParams(window.location.search)
  const page = params.get('page')
  const category = params.get('category')

  if (page === 'gallery' && offeringOrder.includes(category)) return `gallery-category:${category}`

  if (page === 'about' || page === 'gallery' || page === 'contact' || page === 'services') return page
  return 'home'
}

function App() {
  const videoRef = useRef(null)
  const [route, setRoute] = useState(getRouteFromLocation)
  const [transitionStage, setTransitionStage] = useState('idle')
  const routeTransitionTimerRef = useRef(null)
  const aboutPage = route === 'about'
  const galleryPage = route === 'gallery'
  const contactPage = route === 'contact'
  const servicesPage = route === 'services'
  const galleryCategory = route.startsWith('gallery-category:')
    ? orderedGalleryCollections.find((collection) => collection.id === route.slice('gallery-category:'.length))
    : null
  const categoryPage = Boolean(galleryCategory)

  const handleNavigate = (event, item) => {
    if (
      event
      && (
        event.defaultPrevented
        || event.button !== 0
        || event.metaKey
        || event.ctrlKey
        || event.shiftKey
        || event.altKey
      )
    ) return

    event?.preventDefault()

    const destination = new URL(item.href, window.location.href)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const updateRoute = () => {
      window.history.pushState({}, '', `${destination.pathname}${destination.search}${destination.hash}`)
      flushSync(() => setRoute(item.route))
    }
    const revealDestination = () => {
      const target = destination.hash
        ? document.getElementById(destination.hash.slice(1))
        : document.getElementById('top')

      target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
    }

    const revealWithFallbackTransition = () => {
      window.clearTimeout(routeTransitionTimerRef.current)
      setTransitionStage('exiting')

      routeTransitionTimerRef.current = window.setTimeout(() => {
        updateRoute()
        setTransitionStage('entering')
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => setTransitionStage('idle'))
          revealDestination()
        })
      }, 190)
    }

    // Collection pages own their entrance sequence, so reveal them directly.
    if (item.route.startsWith('gallery-category:')) {
      window.clearTimeout(routeTransitionTimerRef.current)
      setTransitionStage('idle')
      updateRoute()
      window.requestAnimationFrame(revealDestination)
      return
    }

    if (!reduceMotion && document.startViewTransition && item.route !== route) {
      const transition = document.startViewTransition(updateRoute)
      transition.finished.finally(revealDestination)
      return
    }

    if (!reduceMotion && item.route !== route) {
      revealWithFallbackTransition()
      return
    }

    updateRoute()
    window.requestAnimationFrame(revealDestination)
  }

  useEffect(() => () => window.clearTimeout(routeTransitionTimerRef.current), [])

  useEffect(() => {
    const syncRoute = () => setRoute(getRouteFromLocation())
    window.addEventListener('popstate', syncRoute)

    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  useEffect(() => {
    if (aboutPage || galleryPage || contactPage || servicesPage || categoryPage) return undefined

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

    const syncVideoPlayback = () => {
      if (!videoRef.current) return

      if (motionPreference.matches) {
        videoRef.current.pause()
      } else {
        videoRef.current.play().catch(() => {})
      }
    }

    syncVideoPlayback()
    motionPreference.addEventListener('change', syncVideoPlayback)

    return () => motionPreference.removeEventListener('change', syncVideoPlayback)
  }, [aboutPage, contactPage, galleryPage, servicesPage, categoryPage])

  useEffect(() => {
    document.title = categoryPage
      ? `YL Event Studio — ${galleryCategory.title} Gallery`
      : aboutPage
      ? 'YL Event Studio — Experience & Excellence'
      : galleryPage
        ? 'YL Event Studio — Gallery'
        : contactPage
          ? 'YL Event Studio — Contact'
          : servicesPage
            ? 'YL Event Studio — Services'
            : 'YL Event Studio | Experience Event'
  }, [aboutPage, contactPage, galleryPage, servicesPage, categoryPage, galleryCategory?.id])

  useEffect(() => {
    if (aboutPage || galleryPage || contactPage || servicesPage || categoryPage || !window.location.hash) return undefined

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1))
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [aboutPage, contactPage, galleryPage, servicesPage, categoryPage])

  const frameRoute = (content) => (
    <div className="route-stage" data-stage={transitionStage}>
      {content}
    </div>
  )

  if (categoryPage) return frameRoute(
    <GalleryCategoryLanding
      collection={galleryCategory}
      collections={orderedGalleryCollections}
      key={galleryCategory.id}
      onNavigate={handleNavigate}
    />,
  )
  if (aboutPage) return frameRoute(<AboutPage onNavigate={handleNavigate} />)
  if (galleryPage) return frameRoute(<GalleryPage onNavigate={handleNavigate} />)
  if (contactPage) return frameRoute(<ContactPage onNavigate={handleNavigate} />)
  if (servicesPage) return frameRoute(<ServicesPage onNavigate={handleNavigate} />)

  return frameRoute(
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content" className="overflow-hidden bg-paper">
      <section id="top" className="relative flex h-[100svh] min-h-[640px] w-full flex-col overflow-hidden">
        <div className="absolute inset-0 z-0 bg-mist" aria-hidden="true">
          <video
            ref={videoRef}
            className="h-[130%] w-full object-cover object-top"
            autoPlay
            muted
            loop
            playsInline
          >
            <source
              src="https://d8j0ntlcm91z4.cloudfront.net/user_3EbwZlqzOqB1o8w5kRgn5G0S5L8/hf_20260804_070601_29c02054-fa66-4470-af8f-93e0062a326b.mp4"
              type="video/mp4"
            />
          </video>
        </div>
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-paper/10 via-transparent to-ink/10" aria-hidden="true" />

        <SiteHeader onNavigate={handleNavigate} page={route} />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-12 pt-24 text-center sm:pb-16">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-ink/70">
            An Experiential Event Studio
          </p>

          <h1 className="max-w-5xl font-['Instrument_Serif'] text-5xl leading-[0.88] tracking-tight text-ink sm:text-6xl md:text-7xl lg:text-[6.5rem]">
            <span className="hero-liquid-line">A beautiful space for</span>
            <span className="hero-liquid-line">whatever you imagine.</span>
          </h1>

          <p className="hero-summary mt-6 max-w-4xl rounded-2xl border border-paper/35 bg-paper/45 px-6 py-3.5 text-base leading-relaxed text-ink/80 backdrop-blur-md md:mt-7 md:px-10 md:text-lg">
            A flexible, professional setting for private gatherings, creative productions,
            <span className="block">
              and corporate events—thoughtfully designed to become entirely yours.
            </span>
          </p>
        </div>

        <a
          className="absolute bottom-4 left-1/2 z-10 flex min-h-11 -translate-x-1/2 items-center text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/60 transition-colors hover:text-ink"
          href="#solutions"
        >
          Explore the space ↓
        </a>
      </section>

      <section id="solutions" className="solutions-section scroll-mt-28 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
        <div className="mx-auto max-w-7xl">
          <div>
            <p className="section-label">Designed around your gathering</p>
            <h2 className="mt-4 font-['Instrument_Serif'] text-5xl leading-[0.94] tracking-tight sm:text-6xl lg:whitespace-nowrap lg:text-[clamp(3.5rem,5.6vw,4.5rem)]">
              Every event, thoughtfully brought to life.
            </h2>
            <p className="mt-6 text-base leading-7 text-ink/65 lg:whitespace-nowrap">
              Start with a refined, versatile backdrop, then shape every detail around your
              people, purpose, and point of view.
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20">
            {solutions.map((solution) => {
              return (
              <article
                className="liquid-card group flex min-h-[340px] flex-col overflow-hidden rounded-[2.25rem] p-7 transition-transform duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0 sm:p-8"
                key={solution.title}
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/55">
                    {solution.detail}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-mist transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
                  >
                    <span
                      className="solution-icon h-6 w-6"
                      style={{ maskImage: `url(${solution.icon})`, WebkitMaskImage: `url(${solution.icon})` }}
                    />
                  </span>
                </div>
                <div className="mt-12">
                  <h3 className="font-['Instrument_Serif'] text-4xl leading-none tracking-tight">
                    {solution.title}
                  </h3>
                  <p className="mt-4 text-base leading-7 text-ink/65">
                    {solution.description}
                  </p>
                </div>
              </article>
              )
            })}
          </div>
        </div>
      </section>

      <div className="gallery-surface page-content">
        <section id="gallery" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
          <div className="mx-auto max-w-7xl">
            <div>
              <div>
                <p className="section-label">Gallery</p>
                <h2 className="mt-4 font-['Instrument_Serif'] text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl">
                  Your vision, our innovation.
                </h2>
              </div>
              <p className="mt-6 max-w-4xl text-base leading-7 text-ink/70 lg:whitespace-nowrap">
                From sunlit gatherings to evening celebrations, the studio changes character with every host.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:h-[720px] md:grid-cols-12 md:grid-rows-2 lg:mt-14">
              {gallery.map((image) => (
                <figure
                  className={`group relative min-h-[320px] overflow-hidden rounded-[1.75rem] border border-paper/80 shadow-lg shadow-charcoal/10 ${image.className}`}
                  key={image.src}
                >
                  <img
                    alt={image.alt}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
                    height="900"
                    loading="lazy"
                    sizes="(min-width: 768px) 50vw, 100vw"
                    src={image.src}
                    width="1200"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-transparent to-transparent" aria-hidden="true" />
                  <figcaption className="absolute bottom-0 left-0 p-6 font-['Instrument_Serif'] text-2xl text-paper sm:p-7 sm:text-3xl">
                    {image.label}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="section-label">About YL Event Studio</p>
              <h2 className="mt-4 max-w-4xl font-['Instrument_Serif'] text-5xl leading-[0.94] tracking-tight sm:text-6xl lg:text-7xl">
                A blank canvas,
                <span className="block">without the blank feeling.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-7 text-ink/75 sm:text-lg sm:leading-8">
                With 10+ years of experience in the event industry, YL Event Studio brings
                seasoned insight to every gathering. Our flexible indoor and outdoor
                spaces, thoughtful finishes, and production-friendly approach make it easier to
                turn each idea into a memorable experience.
              </p>
              <div className="mt-8 flex flex-wrap gap-2.5">
                {['Private gatherings', 'Creative productions', 'Corporate events'].map((item) => (
                  <span
                    className="whitespace-nowrap rounded-full border border-ink/15 bg-paper/60 px-4 py-2 text-sm font-medium text-ink/80 lg:px-2.5 2xl:px-4"
                    key={item}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="section-label">How it comes together</p>
              <h2 className="mt-4 font-['Instrument_Serif'] text-5xl leading-[0.94] tracking-tight sm:text-6xl">
                From first walkthrough to final toast.
              </h2>
            </div>

            <ol className="mt-14 border-t border-ink/15 lg:mt-20">
              {[
                ['01', 'Share the idea', 'Tell us what you are planning, when it is happening, and how you want it to feel.'],
                ['02', 'Shape the creativity', 'Walk through the studio, explore layouts, and make a plan around your guest experience.'],
                ['03', 'Make it memorable', 'Bring in the details that are yours. We provide the setting; you create the moment.'],
              ].map(([number, title, description]) => (
                <li className="grid gap-4 border-b border-ink/15 py-7 sm:grid-cols-12 sm:items-center sm:py-9" key={number}>
                  <span className="text-xs font-semibold tracking-[0.18em] text-ink/65 sm:col-span-2">{number}</span>
                  <h3 className="font-['Instrument_Serif'] text-3xl sm:col-span-4 sm:text-4xl xl:col-span-3">{title}</h3>
                  <p className="max-w-xl text-base leading-7 text-ink/70 sm:col-span-6 xl:col-span-7 xl:max-w-none xl:whitespace-nowrap">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      <section id="contact" className="scroll-mt-20 bg-paper px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="relative mx-auto flex min-h-[620px] max-w-[1500px] items-center justify-center overflow-hidden rounded-[2.5rem] bg-accent px-5 py-20 text-center">
          <div className="contact-orb contact-orb-one" aria-hidden="true" />
          <div className="contact-orb contact-orb-two" aria-hidden="true" />
          <div className="relative z-10 flex max-w-4xl flex-col items-center">
            <p className="section-label">Plan your event</p>
            <h2 className="mt-5 font-['Instrument_Serif'] text-4xl leading-[0.9] tracking-tight sm:text-6xl lg:whitespace-nowrap lg:text-7xl">
              Let&apos;s bring your event to life.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-ink/70">
              Share the event date, type, and what you are imagining or planning.
            </p>
            <a
              className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-7 py-3.5 text-sm font-semibold text-paper shadow-[0_10px_30px_rgba(42,51,1,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(42,51,1,0.30)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-accent active:scale-[0.98] motion-reduce:hover:translate-y-0"
              href="mailto:hello@yleventstudio.com?subject=Event%20inquiry"
            >
              Start an inquiry
              <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </a>
            <a className="mt-4 text-xs font-medium text-[#2A3301]/60 underline decoration-[#2A3301]/25 underline-offset-4 hover:text-[#2A3301]" href="mailto:hello@yleventstudio.com">
              hello@yleventstudio.com
            </a>
          </div>
        </div>
      </section>

      <SiteFooter />
      </main>
    </>,
  )
}

export default App
