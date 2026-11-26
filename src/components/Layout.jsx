import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import SiteFooter from './SiteFooter'
import WhatsAppFloat from './WhatsAppFloat'
import CookieNotice from './CookieNotice'
import SeoMetadata from './SeoMetadata'
import Breadcrumbs from './Breadcrumbs'

export default function Layout({ children }) {
  const location = useLocation()

  useEffect(() => {
    document.body.classList.add('react-site')
    return () => document.body.classList.remove('react-site')
  }, [])

  useEffect(() => {
    const trackWhatsApp = (event) => {
      if (!event.target.closest?.('a[href^="https://wa.me/"]')) return
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event: 'whatsapp_click' })
    }
    document.addEventListener('click', trackWhatsApp)
    return () => document.removeEventListener('click', trackWhatsApp)
  }, [])

  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() => {
        document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
      })
      return
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname, location.hash])

  return (
    <>
      <SeoMetadata pathname={location.pathname} />
      <Navbar />

      <main><Breadcrumbs pathname={location.pathname} />{children}</main>
      <SiteFooter />
      <CookieNotice />
      <WhatsAppFloat />
    </>
  )
}
