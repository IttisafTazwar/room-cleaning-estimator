import { Sparkles, Bug } from 'lucide-react'

export const SERVICES = [
  {
    id: 'cleaning',
    name: 'General cleaning',
    description: 'Surfaces, floors, windows and a fresh finish.',
    icon: Sparkles,
    available: true,
  },
  {
    id: 'pest-control',
    name: 'Pest control',
    description: 'Treatment for common household pests.',
    icon: Bug,
    available: false,
  },
]