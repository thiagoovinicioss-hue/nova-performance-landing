import './style.css'

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Scroll progress ---------- */
const progress = document.querySelector('.scroll-progress')
const onScrollProgress = () => {
  const total = document.documentElement.scrollHeight - window.innerHeight
  progress.style.transform = `scaleX(${total > 0 ? window.scrollY / total : 0})`
}

/* ---------- Header state ---------- */
const header = document.getElementById('siteHeader')
const onHeaderScroll = () => {
  header.classList.toggle('scrolled', window.scrollY > 30)
}

/* ---------- Mobile menu ---------- */
const burger = document.getElementById('navBurger')
const mobileMenu = document.getElementById('mobileMenu')

const closeMenu = () => {
  burger.classList.remove('open')
  burger.setAttribute('aria-expanded', 'false')
  mobileMenu.classList.remove('open')
  mobileMenu.setAttribute('aria-hidden', 'true')
  document.body.style.overflow = ''
}
const toggleMenu = () => {
  const open = mobileMenu.classList.toggle('open')
  burger.classList.toggle('open', open)
  burger.setAttribute('aria-expanded', String(open))
  mobileMenu.setAttribute('aria-hidden', String(!open))
  document.body.style.overflow = open ? 'hidden' : ''
}
burger.addEventListener('click', toggleMenu)
mobileMenu.addEventListener('click', (e) => {
  if (e.target.closest('a')) closeMenu()
})
window.addEventListener('resize', () => {
  if (window.innerWidth >= 900) closeMenu()
})

/* ---------- Scroll reveal ---------- */
const revealables = document.querySelectorAll('[data-reveal]')
if (prefersReduced || !('IntersectionObserver' in window)) {
  revealables.forEach((el) => el.classList.add('revealed'))
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed')
          io.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  )
  revealables.forEach((el) => io.observe(el))
}

/* ---------- Count-up numbers ---------- */
const counts = document.querySelectorAll('.count')
const animateCount = (el) => {
  const target = parseFloat(el.dataset.count)
  const decimals = parseInt(el.dataset.decimals || '0', 10)
  const suffix = el.dataset.suffix || ''
  const duration = 1600
  const start = performance.now()

  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - p, 4)
    const val = target * eased
    el.textContent =
      val.toLocaleString('pt-BR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }) +
      (p === 1 ? suffix : '')
    if (p < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

if (counts.length && !prefersReduced) {
  const cio = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target)
          cio.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.4 }
  )
  counts.forEach((el) => cio.observe(el))
}

/* ---------- Hero parallax (desktop, no touch) ---------- */
const hero = document.getElementById('hero')
const heroMedia = document.querySelector('.hero-media')
if (!prefersReduced && window.matchMedia('(pointer: fine)').matches && heroMedia) {
  let raf = 0
  hero.addEventListener('mousemove', (e) => {
    const { innerWidth, innerHeight } = window
    const x = (e.clientX / innerWidth - 0.5) * 20
    const y = (e.clientY / innerHeight - 0.5) * 12
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      heroMedia.style.transform = `translate(${x}px, ${y}px) scale(1.05)`
    })
  })
  hero.addEventListener('mouseleave', () => {
    cancelAnimationFrame(raf)
    heroMedia.style.transform = 'scale(1)'
  })
}

/* ---------- Card tilt microinteraction ---------- */
const tiltables = document.querySelectorAll('.card--mod, .coach, .testi, .plan')
if (!prefersReduced && window.matchMedia('(pointer: fine)').matches && tiltables.length) {
  tiltables.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `translateY(-6px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg)`
    })
    el.addEventListener('mouseleave', () => {
      el.style.transform = ''
    })
  })
}

/* ---------- FAQ (enhance <details> with smooth open) ---------- */
document.querySelectorAll('.faq-item').forEach((item) => {
  const summary = item.querySelector('summary')
  summary.addEventListener('click', (e) => {
    if (item.classList.contains('animating')) e.preventDefault()
  })
})

/* ---------- Trial form ---------- */
const form = document.getElementById('trialForm')
const success = document.getElementById('formSuccess')

const setError = (input, bad) => {
  input.classList.toggle('err', bad)
}

form?.addEventListener('submit', (e) => {
  e.preventDefault()
  let ok = true
  const name = form.querySelector('#f-name')
  const whats = form.querySelector('#f-whats')
  const goal = form.querySelector('#f-goal')
  const time = form.querySelector('#f-time')

  const nameOk = name.value.trim().length >= 3
  const whatsOk = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/.test(whats.value.trim())
  const goalOk = goal.value !== ''
  const timeOk = time.value !== ''

  setError(name, !nameOk)
  setError(whats, !whatsOk)
  setError(goal, !goalOk)
  setError(time, !timeOk)

  if (!(nameOk && whatsOk && goalOk && timeOk)) {
    const firstError = form.querySelector('.err')
    firstError?.focus({ preventScroll: false })
    return
  }

  success.classList.add('show')
  form.querySelector('.btn')?.setAttribute('disabled', 'true')
  form.querySelector('.btn')?.animate(
    [{ opacity: 1 }, { opacity: 0.5 }],
    { duration: 600, fill: 'forwards' }
  )
  form.reset()
  window.scrollTo({ top: success.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' })
})

/* ---------- Sticky mobile CTA (injected near the bottom, thumb zone) ---------- */
if (window.innerWidth < 900) {
  const bar = document.createElement('div')
  bar.className = 'sticky-cta'
  bar.innerHTML =
    '<a href="#cta" class="btn btn-solid btn-block" style="--_pad:1.15em 1.6em">Agendar aula experimental — grátis</a>'
  document.body.appendChild(bar)
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) bar.remove()
  })
}

/* ---------- Unified scroll handlers ---------- */
let scrollRaf = 0
const onScroll = () => {
  cancelAnimationFrame(scrollRaf)
  scrollRaf = requestAnimationFrame(() => {
    onScrollProgress()
    onHeaderScroll()
  })
}
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()
onScrollProgress()