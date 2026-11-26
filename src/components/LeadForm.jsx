import { useState } from 'react'
import { SITE } from '../config/site'

const whatsappUrl = `https://wa.me/${SITE.phone.replace('+', '')}`
const web3FormsEndpoint = 'https://api.web3forms.com/submit'

const initialForm = {
  service: '',
  household: '',
  location: '',
  startDate: '',
  budget: '',
  name: '',
  email: '',
  phone: '',
  message: '',
  isEmployer: false,
  privacyConsent: false,
  website: '',
}

const nairobiLocations = [
  'Adams Arcade', 'Airbase', 'Bahati', 'Buru Buru', 'CBD / City Centre', 'Clay City',
  'Dagoretti', 'Dagoretti Corner', 'Dandora', 'Donholm', 'Eastleigh', 'Embakasi', 'Fedha',
  'Garden Estate', 'Githogoro', 'Githurai', 'Gigiri', 'Golf Course', 'Hardy', 'Highridge',
  'Hurlingham', 'Huruma', 'Imara Daima', 'Industrial Area', 'Jamhuri', 'Kahawa', 'Kahawa West',
  'Kangemi', 'Karen', 'Kariobangi', 'Kasarani', 'Kawangware', 'Kayole', 'Kiambu Road', 'Kibera',
  'Kileleshwa', 'Kilimani', 'Kitisuru', 'Komarock', 'Kyuna', 'Langata', 'Lavington', 'Loresho', 'Lower Kabete',
  'Madaraka', 'Mathare', 'Mbagathi', 'Mihango', 'Mirema', 'Mountain View', 'Muthaiga',
  'Muthaiga North', 'Mwiki', 'Nairobi West', 'Ngara', 'Ngong Road', 'Njiru', 'Nyayo Estate',
  'Nyari', 'Parklands', 'Pangani', 'Peponi', 'Pipeline', 'Ridgeways', 'Riruta', 'Riverside', 'Rosslyn', 'Roysambu',
  'Runda', 'Runda Mumwe', 'South B', 'South C', 'Spring Valley', 'Tassia', 'Thigiri', 'Thome',
  'Umoja', 'Upper Hill', 'Utawala', 'Waithaka', 'Westlands', 'Zimmerman',
]

const nearbyLocations = [
  { area: 'Athi River', county: 'Machakos County' },
  { area: 'Katani', county: 'Machakos County' },
  { area: 'Mavoko', county: 'Machakos County' },
  { area: 'Mlolongo', county: 'Machakos County' },
  { area: 'Syokimau', county: 'Machakos County' },
  { area: 'Banana Hill', county: 'Kiambu County' },
  { area: 'Gachie', county: 'Kiambu County' },
  { area: 'Gitaru', county: 'Kiambu County' },
  { area: 'Juja', county: 'Kiambu County' },
  { area: 'Kabete', county: 'Kiambu County' },
  { area: 'Kahawa Sukari', county: 'Kiambu County' },
  { area: 'Kiamumbi', county: 'Kiambu County' },
  { area: 'Kiambu Town', county: 'Kiambu County' },
  { area: 'Kikuyu', county: 'Kiambu County' },
  { area: 'Kinoo', county: 'Kiambu County' },
  { area: 'Limuru', county: 'Kiambu County' },
  { area: 'Migaa', county: 'Kiambu County' },
  { area: 'Ruiru / Membley', county: 'Kiambu County' },
  { area: 'Kamakis', county: 'Kiambu County' },
  { area: 'Muchatha', county: 'Kiambu County' },
  { area: 'Ndenderu', county: 'Kiambu County' },
  { area: 'Northlands City, Ruiru', county: 'Kiambu County' },
  { area: 'Ruiru', county: 'Kiambu County' },
  { area: 'Ruaka', county: 'Kiambu County' },
  { area: 'Tatu City, Ruiru', county: 'Kiambu County' },
  { area: 'Thika', county: 'Kiambu County' },
  { area: 'Thindigua', county: 'Kiambu County' },
  { area: 'Uthiru', county: 'Kiambu County' },
  { area: 'Wangige', county: 'Kiambu County' },
  { area: 'Rironi', county: 'Kiambu County' },
  { area: 'Kandisi', county: 'Kajiado County' },
  { area: 'Kiserian', county: 'Kajiado County' },
  { area: 'Kitengela', county: 'Kajiado County' },
  { area: 'Kisaju', county: 'Kajiado County' },
  { area: 'Matasia', county: 'Kajiado County' },
  { area: 'Ngong', county: 'Kajiado County' },
  { area: 'Nkaimurunya', county: 'Kajiado County' },
  { area: 'Ongata Rongai', county: 'Kajiado County' },
  { area: 'Oloolua', county: 'Kajiado County' },
  { area: 'Olooloitikosh', county: 'Kajiado County' },
  { area: 'Olkeri', county: 'Kajiado County' },
  { area: 'Olekasasi', county: 'Kajiado County' },
  { area: 'Embulbul', county: 'Kajiado County' },
  { area: 'Champagne Ridge', county: 'Kajiado County' },
  { area: 'Rimpa', county: 'Kajiado County' },
  { area: 'Tuala', county: 'Kajiado County' },
  { area: 'Greenpark Estate, Athi River', county: 'Machakos County' },
  { area: 'Lukenya', county: 'Machakos County' },
]

function loadServiceLocations() {
  return [
    ...nairobiLocations,
    ...nearbyLocations.map(({ area, county }) => `${area}, ${county}`),
  ]
}

export default function LeadForm({ initialService = '', compact = false }) {
  const initialValues = { ...initialForm, service: initialService }
  const [form, setForm] = useState(initialValues)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    const formElement = event.currentTarget
    setStatus({ type: '', message: '' })

    if (form.website) {
      setStatus({ type: 'success', message: 'Your request has been submitted successfully.' })
      setForm(initialValues)
      return
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY
    if (!accessKey) {
      setStatus({ type: 'error', message: 'The booking form is not configured yet. Please contact us using the WhatsApp or email links below.' })
      return
    }

    setIsSubmitting(true)
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 60000)
    try {
      const formData = new FormData(formElement)
      formData.delete('website')
      formData.delete('isEmployer')
      formData.delete('privacyConsent')
      formData.delete('household')
      formData.delete('startDate')
      formData.delete('budget')
      formData.set('access_key', accessKey)
      formData.set('subject', `New ${form.service} request from the website`)
      formData.set('from_name', SITE.name)
      formData.set('household_setup', form.household)
      formData.set('preferred_start_date', form.startDate)
      formData.set('monthly_budget', form.budget)
      formData.set('client_or_employer', form.isEmployer ? 'Yes' : 'No')
      formData.set('privacy_consent', form.privacyConsent ? 'Yes' : 'No')
      const payload = Object.fromEntries(formData.entries())

      const response = await fetch(web3FormsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      const responseMessage = data.message || data.body?.message
      if (!response.ok || !data.success) {
        throw new Error(responseMessage || 'Unable to submit your request right now.')
      }

      setStatus({ type: 'success', message: responseMessage || 'Your request has been submitted successfully.' })
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event: 'form_submit', form: 'employer_enquiry' })
      setForm(initialValues)
    } catch (error) {
      setStatus({ type: 'error', message: error.name === 'AbortError' ? 'The request timed out before the server responded.' : error.message || 'Something went wrong while sending your request.' })
    } finally {
      window.clearTimeout(timeoutId)
      setIsSubmitting(false)
    }
  }

  if (status.type === 'success') {
    return (
      <div className="booking-success" role="status" aria-live="polite">
        <span className="booking-success-icon" aria-hidden="true">✓</span>
        <h4>Request received</h4>
        <p>{status.message}</p>
        <button className="btn btn-secondary" type="button" onClick={() => setStatus({ type: '', message: '' })}>Send another request</button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={`lead-form${compact ? ' lead-form-compact' : ''}`}>
      <section className="booking-section booking-section-service" aria-labelledby="booking-service-heading">
        <h4 id="booking-service-heading">What support do you need?</h4>
        <label>
          Service Required
          <select name="service" value={form.service} onChange={handleChange} required>
            <option value="">Select service</option>
            <option value="Live-in Nanny">Live-in Nanny</option>
            <option value="Live-out Nanny">Live-out Nanny</option>
            <option value="Babysitter">Babysitter</option>
            <option value="Househelp">Househelp</option>
            <option value="Caregiver">Elderly Caregiver</option>
            <option value="House Manager">House Manager</option>
            <option value="Home-care consultation">Home-care consultation</option>
          </select>
        </label>
        <label>
          Household Setup
          <select name="household" value={form.household} onChange={handleChange} required>
            <option value="">Select household size</option>
            <option value="1 Child">1 Child</option>
            <option value="2 Children">2 Children</option>
            <option value="3+ Children">3+ Children</option>
            <option value="Adults / Elderly Only">Adults / Elderly Only</option>
          </select>
        </label>
      </section>

      <section className="booking-section booking-section-location" aria-labelledby="booking-location-heading">
        <h4 id="booking-location-heading">Where and when?</h4>
        <label>
          Location (Nairobi &amp; nearby areas)
          <input name="location" list="nairobi-location-options" value={form.location} onChange={handleChange} placeholder="Type or choose an area" autoComplete="address-level2" required />
          <datalist id="nairobi-location-options">
            {loadServiceLocations().map((location) => <option key={location.trim()} value={location.trim()} />)}
          </datalist>
          <span className="location-help">Includes Nairobi, Kiambu, Kajiado, and nearby Machakos areas. You can also type another location.</span>
        </label>
        <label>
          Preferred Start Date
          <select name="startDate" value={form.startDate} onChange={handleChange} required>
            <option value="">Choose a start date</option>
            <option value="Immediately">Immediately</option>
            <option value="Within a week">Within a week</option>
            <option value="This month">This month</option>
            <option value="Flexible">I'm flexible</option>
          </select>
        </label>
        <label>
          Monthly Budget
          <select name="budget" value={form.budget} onChange={handleChange} required>
            <option value="">Choose a budget range</option>
            <option value="KES 12,000 - 15,000">KES 12,000 - 15,000</option>
            <option value="KES 15,000 - 20,000">KES 15,000 - 20,000</option>
            <option value="KES 20,000+">KES 20,000+</option>
            <option value="To be discussed">To be discussed</option>
          </select>
        </label>
      </section>

      <section className="booking-section booking-section-contact" aria-labelledby="booking-contact-heading">
        <h4 id="booking-contact-heading">How can we reach you?</h4>
        <label>
          Your Name
          <input autoComplete="name" name="name" value={form.name} onChange={handleChange} placeholder="Full name" required />
        </label>
        <label>
          Email
          <input autoComplete="email" type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
        </label>
        <label>
          WhatsApp / Phone Number
          <input autoComplete="tel" type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="07XX XXX XXX" required />
        </label>
        <label>
          <span>Additional Details <span className="optional-label">(optional)</span></span>
          <textarea name="message" value={form.message} onChange={handleChange} rows="3" placeholder="Tell us about your household's needs" />
        </label>
        <label className="booking-check">
          <input type="checkbox" name="isEmployer" checked={form.isEmployer} onChange={handleChange} required />
          <span>I am a client or employer looking to hire a service provider.</span>
        </label>
        <label className="booking-check">
          <input type="checkbox" name="privacyConsent" checked={form.privacyConsent} onChange={handleChange} required />
          <span>I have read and agree to the <a href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</a> and acknowledge the <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.</span>
        </label>
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Submit Booking Request'}</button>
        {isSubmitting && <p className="form-submitting-note" role="status">The booking server may take up to 50 seconds to wake up. Please keep this page open.</p>}
      </section>

      <label className="form-honeypot" aria-hidden="true">Website<input name="website" value={form.website} onChange={handleChange} tabIndex={-1} autoComplete="off" /></label>
      {status.type === 'error' && <div className="form-status error" role="alert">{status.message} Please contact us on <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a> or email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</div>}
    </form>
  )
}
