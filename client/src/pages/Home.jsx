import { Link } from 'react-router-dom'
import {
    DoorOpen,
    Camera,
    Receipt,
    BedDouble,
    Bath,
    ChefHat,
    Sofa,
} from 'lucide-react'
import HeroRooms from '../components/HeroRooms'
import './Home.css'

const STEPS = [
    { icon: DoorOpen, title: 'The front door', text: 'Pick your service and rooms' },
    { icon: Camera, title: 'Every room', text: 'Upload guided photos' },
    { icon: Receipt, title: 'The dining table', text: 'See your score and estimate' },
]

const ROOM_TYPES = [
    { icon: BedDouble, name: 'Bedroom' },
    { icon: Bath, name: 'Bathroom' },
    { icon: ChefHat, name: 'Kitchen' },
    { icon: Sofa, name: 'Living room' },
]

function Home() {
    return (
        <main>
            <section className="home-hero container">
                <div>
                    <p className="eyebrow">Make yourself at home</p>
                    <h1>Know the cost before you call a cleaner</h1>
                    <p className="lead">
                        Pick a service, upload a few guided photos, and get a score and
                        price estimate for your space in minutes.
                    </p>
                    <div className="button-row">
                        <Link className="btn btn-primary" to="/services">
                            Check my room
                        </Link>
                        <a className="btn btn-outline" href="#how-it-works">
                            See how it works
                        </a>
                    </div>
                </div>
                <HeroRooms />
            </section>

            <section id="how-it-works" className="home-section container">
                <h2>A quick tour in three stops</h2>
                <div className="card-grid">
                    {STEPS.map(({ icon: Icon, title, text }) => (
                        <div key={title} className="card step-card">
                            <Icon size={24} aria-hidden="true" />
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section id="rooms" className="home-section container">
                <h2>Which room are we looking at?</h2>
                <div className="card-grid room-grid">
                    {ROOM_TYPES.map(({ icon: Icon, name }) => (
                        <div key={name} className="card room-tile">
                            <Icon size={28} aria-hidden="true" />
                            <h3>{name}</h3>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    )
}

export default Home