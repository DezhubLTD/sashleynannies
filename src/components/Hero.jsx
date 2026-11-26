import BookingForm from './BookingForm'
import './Hero.css'

export default function Hero() {
  return (
    <section className="home-hero">
      <img
        className="home-hero-image"
        src="https://res.cloudinary.com/csxrkqpi/image/upload/v1789380917/images_1.jpg"
        srcSet="https://res.cloudinary.com/csxrkqpi/image/upload/f_webp,w_800,c_limit/v1789380917/images_1.jpg 800w, https://res.cloudinary.com/csxrkqpi/image/upload/f_webp,w_1600,c_limit/v1789380917/images_1.jpg 1600w"
        sizes="(min-width: 56.25rem) 50vw, 100vw"
        width="678"
        height="452"
        alt="Care professional providing attentive support at home"
        fetchpriority="high"
        decoding="async"
      />
      <div className="home-hero-grid">
        <div className="home-hero-copy">
          <span className="home-hero-badge">Nairobi&apos;s Most Trusted Agency</span>
          <h1>Vetted Nannies, Househelps &amp; Caregivers in Nairobi</h1>
          <p>
            Looking for trusted household support in Nairobi? Sashley Nannies helps local and expatriate
            families explore nanny, caregiver, househelp, and house manager placements with thoughtful
            matching and screening.
          </p>

          <div className="home-hero-actions">
            <a href="#contact" className="btn btn-primary">Find a Helper Today</a>
            <a href="/vetting-process" className="btn btn-secondary">See How We Vet</a>
          </div>

          <div className="home-hero-stats">
            <div><strong>1,200+</strong><span>Placements</span></div>
            <div><strong>100%</strong><span>DCI Checked</span></div>
            <div><strong>30-Day</strong><span>Replacement</span></div>
          </div>
        </div>

        <aside className="home-hero-booking-card" id="contact">
          <h2>Book a Vetted Service Provider</h2>
          <p>For families and employers hiring domestic staff.</p>
          <BookingForm />
        </aside>
      </div>
    </section>
  )
}
