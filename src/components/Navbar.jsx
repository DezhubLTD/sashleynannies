import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import './Navbar.css'

const navItems = [
  { label: 'About Us', to: '/#about' },
  { label: 'Why Choose Us', to: '/why-us' },
  { label: 'Services', to: '/services' },
  { label: 'Vetting Process', to: '/vetting-process' },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const headerRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 4)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const closeOnOutsideTap = (event) => {
      if (!headerRef.current?.contains(event.target)) setMobileMenuOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideTap)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideTap)
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [mobileMenuOpen])

  return (
    <>
      {mobileMenuOpen && (
        <button
          className="site-menu-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <header
        ref={headerRef}
        className={`site-header${isScrolled ? ' is-scrolled' : ''}${mobileMenuOpen ? ' is-menu-open' : ''}`}
      >
        <div className="site-nav-wrap">
          <Link to="/" className="site-brand" aria-label="Sashley Nannies home">
            <BrandLogo className="site-brand-logo" alt="Sashley Nannies & Caregivers Agency" />
            <span className="site-brand-copy">
              <span className="site-brand-name">Sashley Nannies</span>
              <span className="site-brand-tagline">Your Trusted Go-To Nanny</span>
            </span>
          </Link>

          <button
            className="site-menu-toggle"
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="site-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span></span><span></span><span></span>
          </button>

          <nav
            id="site-navigation"
            className="site-main-nav"
            aria-label="Main navigation"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to !== '/#about'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => {
                  const isAboutSection = item.to === '/#about'
                    && location.pathname === '/'
                    && location.hash === '#about'
                  return isAboutSection || (item.to !== '/#about' && isActive) ? 'is-active' : ''
                }}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-nav-actions">
            <a href="/#contact" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Hire a Nanny</a>
            <a href="https://system.dezhubconnect.com/portal/join.php" target="_blank" rel="noreferrer" className="btn btn-secondary" onClick={() => setMobileMenuOpen(false)}>Apply for a Job</a>
          </div>
        </div>
      </header>
    </>
  )
}
