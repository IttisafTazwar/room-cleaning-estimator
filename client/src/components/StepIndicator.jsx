import './StepIndicator.css'

const STEPS = ['Service', 'Rooms', 'Photos', 'Results']

function StepIndicator({ current }) {
  return (
    <ol className="step-indicator" aria-label="Progress">
      {STEPS.map((label, index) => {
        const number = index + 1
        let state = ''
        if (number < current) state = 'is-done'
        if (number === current) state = 'is-current'

        return (
          <li
            key={label}
            className={`step-indicator__item ${state}`}
            aria-current={number === current ? 'step' : undefined}
          >
            {number}. {label}
          </li>
        )
      })}
    </ol>
  )
}

export default StepIndicator