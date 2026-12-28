import AOS from 'aos'
import 'aos/dist/aos.css'
import 'preline'
import { translations } from './translations.js'

const root = document.documentElement
const nav = document.querySelector('nav')
const sections = document.querySelectorAll('section.content')

/* Mobile menu */
const menuToggle = document.getElementById('menu-toggle')
const navGroups = document.querySelectorAll('.nav-group')

function setMenuOpen(open) {
  menuToggle.setAttribute('aria-expanded', open)
  navGroups.forEach((group) => group.toggleAttribute('data-open', open))
}

menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true')
})

document.querySelectorAll('.menu-link').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false))
})

/* Smooth scrolling (runs after the menu closes, so the nav height is right) */
document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault()
    const target = document.querySelector(link.getAttribute('href'))
    window.scrollTo({
      top: target.offsetTop - nav.offsetHeight + 60,
      behavior: 'smooth',
    })
  })
})

/* Highlight the nav link of the section in view */
function trackScroll() {
  const y = window.scrollY + nav.offsetHeight

  sections.forEach((section) => {
    const link = document.querySelector(`nav a[href="#${section.id}"]`)
    const inView =
      y >= section.offsetTop && y < section.offsetTop + section.offsetHeight

    if (inView) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
  })
}

window.addEventListener('scroll', trackScroll)
window.addEventListener('resize', trackScroll)

/* Contact button: a small burst of shapes on click */
const contactButton = document.getElementById('contact-button')
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

contactButton.addEventListener('click', () => {
  if (calmMotion.matches) return
  const box = contactButton.getBoundingClientRect()

  for (let i = 0; i < 16; i++) {
    const shape = document.createElement('span')
    shape.className = `pointer-events-none fixed z-90 size-3 border-2 border-ink ${
      i % 2 ? 'rounded-full' : 'rounded-[2px]'
    } ${i % 3 ? 'bg-canvas' : 'bg-[blueviolet]'}`
    shape.style.left = `${box.left + box.width / 2 - 6}px`
    shape.style.top = `${box.top + box.height / 2 - 6}px`
    document.body.append(shape)

    const angle = (i / 16) * 2 * Math.PI
    const distance = 70 + Math.random() * 70
    const x = Math.cos(angle) * distance * 1.4
    const y = Math.sin(angle) * distance
    shape.animate(
      [
        { transform: 'translate(0, 0) scale(0.4)' },
        { transform: `translate(${x}px, ${y}px) rotate(200deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${x * 1.1}px, ${y + 50}px) rotate(320deg)`, opacity: 0 },
      ],
      { duration: 800, easing: 'ease-out' }
    ).onfinish = () => shape.remove()
  }
})

/* Contact form: opens the visitor's email app with the message filled in */
const contactForm = document.getElementById('contact-form')

contactForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const { contactSubject } = translations[root.lang] || translations.en
  const message = contactForm.elements.message.value.trim()
  const subject = encodeURIComponent(contactSubject)
  const body = encodeURIComponent(message.replace(/\r?\n/g, '\r\n'))
  window.location.href = `mailto:abdulrahmanmalzhrani@gmail.com?subject=${subject}&body=${body}`
})

/* Experience cards: click to open or close the details */
const experience = document.getElementById('experience')
const jobs = experience.firstElementChild

// The section is centred, so a growing card would slide away from the mouse.
// Holding the content where it is makes the card grow downwards only.
function holdJobs() {
  const gap =
    jobs.getBoundingClientRect().top -
    experience.getBoundingClientRect().top -
    parseFloat(getComputedStyle(experience).paddingTop)
  experience.style.alignItems = 'flex-start'
  jobs.style.marginTop = `${gap}px`
}

function releaseJobs() {
  experience.style.alignItems = ''
  jobs.style.marginTop = ''
}

document.querySelectorAll('.job-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true'
    holdJobs()
    button.setAttribute('aria-expanded', open)
    button.closest('article').toggleAttribute('data-open', open)
  })
})

window.addEventListener('resize', releaseJobs)

/* Theme (the saved theme is applied in index.html) */
const themeToggle = document.getElementById('theme-toggle')
themeToggle.checked = root.dataset.theme === 'dark' // show the right icon on load

themeToggle.addEventListener('change', () => {
  const next = themeToggle.checked ? 'dark' : 'light'
  root.dataset.theme = next
  root.classList.toggle('dark', next === 'dark')
  localStorage.setItem('theme', next)
})

/* Language */
function setLanguage(lang) {
  const dictionary = translations[lang] || translations.en

  root.lang = lang
  root.dir = lang === 'ar' ? 'rtl' : 'ltr'
  localStorage.setItem('language', lang)

  document.querySelectorAll('[data-lang]').forEach((element) => {
    const text = dictionary[element.dataset.lang]
    if (text) element.textContent = text
  })

  document.querySelectorAll('[data-lang-placeholder]').forEach((element) => {
    element.placeholder = dictionary[element.dataset.langPlaceholder]
  })
}

document.querySelectorAll('[data-language]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.language))
})

setLanguage(localStorage.getItem('language') || 'en')
trackScroll()
AOS.init()
