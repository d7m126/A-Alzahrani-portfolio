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
}

document.querySelectorAll('[data-language]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.language))
})

setLanguage(localStorage.getItem('language') || 'en')
trackScroll()
AOS.init()
