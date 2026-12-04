import { useRef, useState } from 'react'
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
  privacyConsent: false,
  website: '',
}

const quickLocations = ['Kilimani', 'Karen', 'Ruaka', 'Westlands', 'Kileleshwa']
const startDateOptions = ['ASAP', 'Within 2 weeks', 'Specific date']

function formatPhoneDigits(raw) {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('254')) digits = digits.slice(3)
  if (digits.startsWith('0')) digits = digits.slice(1)
  digits = digits.slice(0, 9)
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean).join(' ')
}

function formatCustomDate(iso) {
  if (!iso) return ''
  const parsed = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
}

const todayIso = new Date().toISOString().slice(0, 10)

export default function LeadForm({ initialService = '', compact = false }) {
  const initialValues = { ...initialForm, service: initialService }
  const formRef = useRef(null)
  const [form, setForm] = useState(initialValues)
  const [step, setStep] = useState(1)
  const [startDateOption, setStartDateOption] = useState('')
  const [startDateError, setStartDateError] = useState(false)
  const [customDateIso, setCustomDateIso] = useState('')
  const [phoneError, setPhoneError] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const resetAll = () => {
    setForm(initialValues)
    setStep(1)
    setStartDateOption('')
    setStartDateError(false)
    setCustomDateIso('')
    setPhoneError(false)
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handlePhoneChange = (event) => {
    setForm((prev) => ({ ...prev, phone: formatPhoneDigits(event.target.value) }))
    if (phoneError) setPhoneError(false)
  }

  const selectedAreas = form.location.split(',').map((item) => item.trim()).filter(Boolean)
  const isAreaSelected = (area) => selectedAreas.some((item) => item.toLowerCase() === area.toLowerCase())

  const toggleLocationChip = (area) => {
    setForm((prev) => {
      const current = prev.location.split(',').map((item) => item.trim()).filter(Boolean)
      const exists = current.some((item) => item.toLowerCase() === area.toLowerCase())
      const next = exists
        ? current.filter((item) => item.toLowerCase() !== area.toLowerCase())
        : [...current, area]
      return { ...prev, location: next.join(', ') }
    })
  }

  const handleDateOptionSelect = (option) => {
    setStartDateOption(option)
    setStartDateError(false)
    if (option === 'Specific date') {
      setForm((prev) => ({ ...prev, startDate: customDateIso ? formatCustomDate(customDateIso) : '' }))
    } else {
      setCustomDateIso('')
      setForm((prev) => ({ ...prev, startDate: option }))
    }
  }

  const handleCustomDateChange = (event) => {
    const iso = event.target.value
    setCustomDateIso(iso)
    setForm((prev) => ({ ...prev, startDate: formatCustomDate(iso) }))
    setStartDateError(false)
  }

  const handleContinue = () => {
    if (formRef.current && !formRef.current.reportValidity()) return
    if (!form.startDate) {
      setStartDateError(true)
      return
    }
    setStep(2)
  }

  const handleBack = () => setStep(1)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    setStatus({ type: '', message: '' })

    if (form.website) {
      resetAll()
      setStatus({ type: 'success', message: 'Your request has been submitted successfully.' })
      return
    }

    const phoneDigits = form.phone.replace(/\s+/g, '')
    if (!/^[17]\d{8}$/.test(phoneDigits)) {
      setPhoneError(true)
      setStatus({ type: 'error', message: 'Please enter a valid Kenyan mobile number (e.g. 712 345 678).' })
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
      const payload = {
        access_key: accessKey,
        subject: `New ${form.service} request from the website`,
        from_name: SITE.name,
        service: form.service,
        household_setup: form.household,
        location: form.location,
        preferred_start_date: form.startDate,
        monthly_budget: form.budget,
        name: form.name,
        email: form.email,
        phone: `+254${phoneDigits}`,
        message: form.message,
        privacy_consent: form.privacyConsent ? 'Yes' : 'No',
      }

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

      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event: 'form_submit', form: 'employer_enquiry' })
      resetAll()
      setStatus({ type: 'success', message: responseMessage || 'Your request has been submitted successfully.' })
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
    <form ref={formRef} onSubmit={handleSubmit} className={`lead-form${compact ? ' lead-form-compact' : ''}`}>
      <div className="booking-progress field-span-full" role="group" aria-label="Booking steps">
        <div className={`booking-progress-step${step === 1 ? ' is-current' : ' is-complete'}`}>
          <span className="booking-progress-dot" aria-hidden="true">{step > 1 ? '✓' : '1'}</span>
          <span className="booking-progress-label">Support &amp; Logistics</span>
        </div>
        <span className="booking-progress-track" aria-hidden="true" />
        <div className={`booking-progress-step${step === 2 ? ' is-current' : ''}`}>
          <span className="booking-progress-dot" aria-hidden="true">2</span>
          <span className="booking-progress-label">Contact &amp; Details</span>
        </div>
      </div>

      {step === 1 && (
        <>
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
            <label className="field-span-full">
              Location (Nairobi &amp; nearby areas)
              <input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Kilimani, Karen, Ruaka" autoComplete="address-level2" required />
              <div className="chip-row" role="group" aria-label="Quick-select areas">
                {quickLocations.map((area) => (
                  <button
                    key={area}
                    type="button"
                    className={`chip${isAreaSelected(area) ? ' is-selected' : ''}`}
                    aria-pressed={isAreaSelected(area)}
                    onClick={() => toggleLocationChip(area)}
                  >
                    {area}
                  </button>
                ))}
              </div>
              <span className="location-help">Covers Nairobi, Kiambu, Kajiado, and nearby Machakos areas.</span>
            </label>
            <label className="field-span-full">
              Preferred Start Date
              <div className="chip-row" role="group" aria-label="Preferred start date">
                {startDateOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`chip${startDateOption === option ? ' is-selected' : ''}`}
                    aria-pressed={startDateOption === option}
                    onClick={() => handleDateOptionSelect(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {startDateOption === 'Specific date' && (
                <input
                  type="date"
                  className="date-picker-field"
                  value={customDateIso}
                  onChange={handleCustomDateChange}
                  min={todayIso}
                  required
                  aria-label="Choose a specific start date"
                />
              )}
              {startDateError && <span className="field-error" role="alert">Please choose when you'd like support to begin.</span>}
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

          <div className="booking-step-actions field-span-full">
            <button type="button" className="btn btn-primary wizard-next" onClick={handleContinue}>Continue</button>
          </div>
        </>
      )}

      {step === 2 && (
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
          <label className="field-span-full">
            WhatsApp / Phone Number
            <div className={`phone-input-group${phoneError ? ' has-error' : ''}`}>
              <span className="phone-prefix" aria-hidden="true">+254</span>
              <input
                autoComplete="tel-national"
                inputMode="numeric"
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handlePhoneChange}
                placeholder="712 345 678"
                pattern="[17]\d{2} \d{3} \d{3}"
                title="Enter a 9-digit Kenyan mobile number"
                aria-describedby={phoneError ? 'phone-error' : undefined}
                required
              />
            </div>
            {phoneError && <span id="phone-error" className="field-error" role="alert">Enter a valid 9-digit Kenyan mobile number.</span>}
          </label>
          <label className="field-span-full">
            <span>Additional Details <span className="optional-label">(optional)</span></span>
            <textarea name="message" value={form.message} onChange={handleChange} rows="4" placeholder="Tell us about your household's needs" />
          </label>
          <label className="booking-check field-span-full">
            <input type="checkbox" name="privacyConsent" checked={form.privacyConsent} onChange={handleChange} required />
            <span>I have read and agree to the <a href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</a> and acknowledge the <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.</span>
          </label>

          <div className="booking-step-actions field-span-full">
            <button type="button" className="btn btn-secondary" onClick={handleBack}>Back</button>
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Submit Booking Request'}</button>
          </div>
          <p className="form-trust-note field-span-full">Vetted &amp; background-checked providers · No upfront commitment</p>
          {isSubmitting && <p className="form-submitting-note field-span-full" role="status">The booking server may take up to 50 seconds to wake up. Please keep this page open.</p>}
        </section>
      )}

      <label className="form-honeypot" aria-hidden="true">Website<input name="website" value={form.website} onChange={handleChange} tabIndex={-1} autoComplete="off" /></label>
      {status.type === 'error' && <div className="form-status error field-span-full" role="alert">{status.message} Please contact us on <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a> or email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</div>}
    </form>
  )
}
