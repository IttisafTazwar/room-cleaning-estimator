import { BedDouble, Bath, ChefHat, Sofa } from 'lucide-react'

// Each room type lists the photos we ask for. Slots marked optional can be
// skipped (for example, a room with no window).
export const ROOM_TYPES = [
  {
    id: 'bedroom',
    name: 'Bedroom',
    icon: BedDouble,
    slots: [
      { id: 'main-wall', name: 'Main wall', hint: 'Stand in the doorway and photograph the wall facing you.' },
      { id: 'floor', name: 'Floor', hint: 'Point the camera down to show the floor and any marks.' },
      { id: 'bed-area', name: 'Bed area', hint: 'Photograph the bed and the space around it.' },
      { id: 'window', name: 'Window', hint: 'Photograph the window and its frame.', optional: true },
    ],
  },
  {
    id: 'bathroom',
    name: 'Bathroom',
    icon: Bath,
    slots: [
      { id: 'shower-bath', name: 'Shower or bath', hint: 'Photograph the whole shower or bath area.' },
      { id: 'toilet', name: 'Toilet', hint: 'Photograph the toilet and the wall behind it.' },
      { id: 'sink-vanity', name: 'Sink and vanity', hint: 'Photograph the sink, tap and benchtop.' },
      { id: 'floor', name: 'Floor', hint: 'Point the camera down to show the floor and any marks.' },
      { id: 'mirror', name: 'Mirror', hint: 'Photograph the mirror and the wall around it.', optional: true },
    ],
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    icon: ChefHat,
    slots: [
      { id: 'benchtop', name: 'Benchtop', hint: 'Photograph the main bench from a little above.' },
      { id: 'sink', name: 'Sink', hint: 'Photograph the sink and the tap.' },
      { id: 'cooktop', name: 'Oven or stovetop', hint: 'Photograph the stovetop and the oven front.' },
      { id: 'floor', name: 'Floor', hint: 'Point the camera down to show the floor and any marks.' },
      { id: 'cabinets', name: 'Cabinets', hint: 'Photograph the cabinet doors and handles.', optional: true },
    ],
  },
  {
    id: 'living-room',
    name: 'Living room',
    icon: Sofa,
    slots: [
      { id: 'main-wall', name: 'Main wall', hint: 'Stand in the doorway and photograph the wall facing you.' },
      { id: 'floor', name: 'Floor', hint: 'Point the camera down to show the floor and any marks.' },
      { id: 'sofa-area', name: 'Sofa area', hint: 'Photograph the sofa and the space around it.' },
      { id: 'window', name: 'Window', hint: 'Photograph the window and its frame.', optional: true },
    ],
  },
]

export const ROOM_TYPE_BY_ID = Object.fromEntries(
  ROOM_TYPES.map((type) => [type.id, type]),
)

export const MAX_ROOMS = 6