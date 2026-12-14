import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import StepIndicator from './components/StepIndicator'
import Home from './pages/Home'
import Services from './pages/Services'
import Rooms from './pages/Rooms'
import Upload from './pages/Upload'
import NotFound from './pages/NotFound'

// Temporary page until we build the real results step.
function ResultsPlaceholder() {
  return (
    <main className="container">
      <StepIndicator current={4} />
      <h1>Results</h1>
      <p className="lead">This step is coming next.</p>
    </main>
  )
}

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/results" element={<ResultsPlaceholder />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App