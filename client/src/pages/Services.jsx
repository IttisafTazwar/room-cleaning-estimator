import { useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import StepIndicator from '../components/StepIndicator'
import { SERVICES } from '../data/services'
import { useEstimate } from '../context/estimateContext'
import './Services.css'

function Services() {
  const { services, toggleService } = useEstimate()
  const navigate = useNavigate()

  return (
    <main className="container">
      <StepIndicator current={1} />
      <h1>What would you like done?</h1>
      <p className="lead">
        Choose the services you need. You can pick more than one.
      </p>

      <div className="service-grid">
        {SERVICES.map(({ id, name, description, icon: Icon, available }) => {
          const selected = services.includes(id)

          return (
            <button
              key={id}
              type="button"
              className={`card service-card ${selected ? 'is-selected' : ''}`}
              disabled={!available}
              aria-pressed={available ? selected : undefined}
              onClick={() => toggleService(id)}
            >
              <Icon size={28} aria-hidden="true" />
              <span className="service-card__name">{name}</span>
              <span className="service-card__text">{description}</span>
              {!available && (
                <span className="service-card__badge">Coming soon</span>
              )}
              {available && selected && (
                <span className="service-card__tick">
                  <Check size={16} aria-hidden="true" /> Selected
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="button-row">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => navigate('/')}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={services.length === 0}
          onClick={() => navigate('/rooms')}
        >
          Continue
        </button>
      </div>
    </main>
  )
}

export default Services