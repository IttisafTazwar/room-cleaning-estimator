import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import StepIndicator from './components/StepIndicator'
import Home from './pages/Home'
import Services from './pages/Services'
import Rooms from './pages/Rooms'
import NotFound from './pages/NotFound'

// Temporary page until we build the real photo upload step.
function UploadPlaceholder() {
  return (
    <main className="container">
      <StepIndicator current={3} />
      <h1>Photos</h1>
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
        <Route path="/upload" element={<UploadPlaceholder />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App