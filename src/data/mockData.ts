import { APP_DATA_VERSION } from '../types'
import type { AppData, AssistanceRequest, Booking, Offer, User, UserRole } from '../types'

/* ------------------------------------------------------------------ */
/* Demo accounts                                                       */
/* ------------------------------------------------------------------ */

export const DEMO_USER_IDS = {
  customer: 'user-rahul-sharma',
  helper: 'user-amit-kumar',
} as const satisfies Record<UserRole, string>

export const DEFAULT_ROLE: UserRole = 'customer'

/** The two accounts the role switcher toggles between. */
export const DEMO_ACCOUNTS: Readonly<Record<UserRole, User>> = {
  customer: {
    id: DEMO_USER_IDS.customer,
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    role: 'customer',
    avatar: 'RS',
    location: 'Panipat',
  },
  helper: {
    id: DEMO_USER_IDS.helper,
    name: 'Amit Kumar',
    email: 'amit@example.com',
    role: 'helper',
    avatar: 'AK',
    location: 'Panipat',
  },
}

/** Other marketplace members, so the demo feels populated. */
const SUPPORTING_USERS: readonly User[] = [
  {
    id: 'user-neha-gupta',
    name: 'Neha Gupta',
    email: 'neha@example.com',
    role: 'customer',
    avatar: 'NG',
    location: 'Panipat',
  },
  {
    id: 'user-sunita-verma',
    name: 'Sunita Verma',
    email: 'sunita@example.com',
    role: 'customer',
    avatar: 'SV',
    location: 'Panipat',
  },
  {
    id: 'user-priya-singh',
    name: 'Priya Singh',
    email: 'priya@example.com',
    role: 'helper',
    avatar: 'PS',
    location: 'Panipat',
  },
  {
    id: 'user-vikram-malik',
    name: 'Vikram Malik',
    email: 'vikram@example.com',
    role: 'helper',
    avatar: 'VM',
    location: 'Panipat',
  },
]

const USER = {
  rahul: DEMO_USER_IDS.customer,
  amit: DEMO_USER_IDS.helper,
  neha: 'user-neha-gupta',
  sunita: 'user-sunita-verma',
  priya: 'user-priya-singh',
  vikram: 'user-vikram-malik',
} as const

const REQUEST = {
  hospital: 'req-seed-hospital-visit',
  phone: 'req-seed-phone-setup',
  tehsil: 'req-seed-tehsil-documents',
  grocery: 'req-seed-grocery-run',
  school: 'req-seed-school-pickup',
  walk: 'req-seed-evening-walk',
  station: 'req-seed-railway-station',
  tuition: 'req-seed-maths-tuition',
} as const

const OFFER = {
  hospitalPriya: 'offer-seed-hospital-priya',
  hospitalVikram: 'offer-seed-hospital-vikram',
  phoneAmit: 'offer-seed-phone-amit',
  tehsilAmit: 'offer-seed-tehsil-amit',
  tehsilVikram: 'offer-seed-tehsil-vikram',
  groceryPriya: 'offer-seed-grocery-priya',
  walkPriya: 'offer-seed-walk-priya',
} as const

/* ------------------------------------------------------------------ */
/* Date helpers — seed dates are relative so the demo never looks stale */
/* ------------------------------------------------------------------ */

const HOUR_MS = 60 * 60 * 1000

function toLocalDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateInDays(now: Date, days: number): string {
  const date = new Date(now)
  date.setDate(date.getDate() + days)
  return toLocalDateString(date)
}

function hoursAgo(now: Date, hours: number): string {
  return new Date(now.getTime() - hours * HOUR_MS).toISOString()
}

/* ------------------------------------------------------------------ */
/* Seed                                                                */
/* ------------------------------------------------------------------ */

/**
 * Builds a fresh copy of the demo dataset.
 * Used only on first launch, after corrupted storage, or on "Reset demo data".
 */
export function createSeedData(now: Date = new Date()): AppData {
  const requests: AssistanceRequest[] = [
    {
      id: REQUEST.hospital,
      customerId: USER.rahul,
      title: 'Accompany my father to a hospital check-up',
      description:
        'My father (72) has a routine cardiology follow-up. Looking for a patient, reliable person to accompany him, help with registration and wait with him until the appointment is done.',
      category: 'senior-citizen',
      location: 'Model Town, Panipat',
      date: dateInDays(now, 2),
      time: '10:00',
      duration: 3,
      budget: 600,
      additionalInstructions: 'He walks slowly and prefers Hindi. The medical file is with the security desk at home.',
      status: 'open',
      createdAt: hoursAgo(now, 5),
    },
    {
      id: REQUEST.phone,
      customerId: USER.rahul,
      title: 'Set up a new smartphone for my mother',
      description:
        'Transfer contacts, set up WhatsApp and video calls, and teach her the basics of using the phone day to day.',
      category: 'digital',
      location: 'Sector 13-17, Panipat',
      date: dateInDays(now, 3),
      time: '17:30',
      duration: 1.5,
      budget: 350,
      additionalInstructions: 'Patience is key — this is her first smartphone.',
      status: 'open',
      createdAt: hoursAgo(now, 20),
    },
    {
      id: REQUEST.tehsil,
      customerId: USER.rahul,
      title: 'Collect certified documents from the Tehsil office',
      description:
        'Pick up certified copies of property documents. An authorisation letter and the fee receipt will be provided.',
      category: 'personal-admin',
      location: 'Tehsil Camp, Panipat',
      date: dateInDays(now, 1),
      time: '11:00',
      duration: 2,
      budget: 500,
      additionalInstructions: 'The office closes for lunch between 1 and 2 PM.',
      status: 'booked',
      createdAt: hoursAgo(now, 48),
    },
    {
      id: REQUEST.grocery,
      customerId: USER.rahul,
      title: 'Weekly grocery run for my parents',
      description:
        'Buy groceries from the list and deliver them to my parents. Payment for groceries will be reimbursed separately.',
      category: 'daily-tasks',
      location: 'Model Town, Panipat',
      date: dateInDays(now, -2),
      time: '09:00',
      duration: 1.5,
      budget: 350,
      additionalInstructions: '',
      status: 'completed',
      createdAt: hoursAgo(now, 96),
    },
    {
      id: REQUEST.school,
      customerId: USER.neha,
      title: 'School pickup for two children',
      description:
        'Pick up my kids (8 and 11) from school and walk them home — about 1.5 km. Need someone dependable.',
      category: 'child-family',
      location: 'HUDA Sector 25, Panipat',
      date: dateInDays(now, 1),
      time: '14:00',
      duration: 1,
      budget: 400,
      additionalInstructions: 'The school will need to see the pickup authorisation I share with you.',
      status: 'open',
      createdAt: hoursAgo(now, 3),
    },
    {
      id: REQUEST.walk,
      customerId: USER.sunita,
      title: 'Evening walk companion for my mother',
      description:
        'My mother enjoys an evening walk in the park but should not go alone. Looking for friendly, chatty company.',
      category: 'companionship',
      location: 'Sector 12, Panipat',
      date: dateInDays(now, 1),
      time: '18:00',
      duration: 1,
      budget: 300,
      additionalInstructions: '',
      status: 'open',
      createdAt: hoursAgo(now, 8),
    },
    {
      id: REQUEST.station,
      customerId: USER.neha,
      title: 'Help at Panipat Junction railway station',
      description:
        'My aunt is travelling to Delhi with two suitcases. Need help with luggage, finding the platform and boarding.',
      category: 'travel-mobility',
      location: 'Panipat Junction, G.T. Road',
      date: dateInDays(now, 4),
      time: '06:15',
      duration: 2,
      budget: 450,
      additionalInstructions: 'Train departs at 7:05 AM.',
      status: 'open',
      createdAt: hoursAgo(now, 26),
    },
    {
      id: REQUEST.tuition,
      customerId: USER.sunita,
      title: 'Maths revision sessions for a Class 8 student',
      description:
        'Two hours of revision on algebra and geometry ahead of mid-term exams. CBSE syllabus.',
      category: 'education',
      location: 'Assandh Road, Panipat',
      date: dateInDays(now, 5),
      time: '16:00',
      duration: 2,
      budget: 500,
      additionalInstructions: '',
      status: 'open',
      createdAt: hoursAgo(now, 30),
    },
  ]

  const offers: Offer[] = [
    {
      id: OFFER.hospitalPriya,
      requestId: REQUEST.hospital,
      helperId: USER.priya,
      proposedPrice: 600,
      introduction:
        'Namaste! I regularly accompany elderly patients to hospital visits and can handle registration and pharmacy pickups.',
      experience: '3 years as a caregiver. First-aid certified.',
      status: 'pending',
      createdAt: hoursAgo(now, 4),
    },
    {
      id: OFFER.hospitalVikram,
      requestId: REQUEST.hospital,
      helperId: USER.vikram,
      proposedPrice: 550,
      introduction: 'Happy to help your father. I have a car and can drive him both ways if needed.',
      experience: '2 years helping seniors with errands and appointments.',
      status: 'pending',
      createdAt: hoursAgo(now, 2),
    },
    {
      id: OFFER.phoneAmit,
      requestId: REQUEST.phone,
      helperId: USER.amit,
      proposedPrice: 300,
      introduction: 'I set up phones for elderly relatives often and explain things slowly and clearly.',
      experience: 'Comfortable with Android and iPhone. Taught digital basics at a community centre.',
      status: 'pending',
      createdAt: hoursAgo(now, 10),
    },
    {
      id: OFFER.tehsilAmit,
      requestId: REQUEST.tehsil,
      helperId: USER.amit,
      proposedPrice: 450,
      introduction: 'I know the Tehsil office process well and can collect the documents in one visit.',
      experience: 'Handled document collection and bill payments for several families.',
      status: 'accepted',
      createdAt: hoursAgo(now, 40),
    },
    {
      id: OFFER.tehsilVikram,
      requestId: REQUEST.tehsil,
      helperId: USER.vikram,
      proposedPrice: 500,
      introduction: 'Available on the requested day and familiar with government offices.',
      experience: 'Former office assistant.',
      status: 'rejected',
      createdAt: hoursAgo(now, 38),
    },
    {
      id: OFFER.groceryPriya,
      requestId: REQUEST.grocery,
      helperId: USER.priya,
      proposedPrice: 350,
      introduction: 'I live nearby and shop at the same market every week.',
      experience: 'Regular grocery runs for three households.',
      status: 'accepted',
      createdAt: hoursAgo(now, 90),
    },
    {
      id: OFFER.walkPriya,
      requestId: REQUEST.walk,
      helperId: USER.priya,
      proposedPrice: 300,
      introduction: 'I love evening walks and would be glad to keep your mother company.',
      experience: 'Volunteer at a senior citizens club.',
      status: 'pending',
      createdAt: hoursAgo(now, 6),
    },
  ]

  const bookings: Booking[] = [
    {
      id: 'booking-seed-tehsil',
      requestId: REQUEST.tehsil,
      customerId: USER.rahul,
      helperId: USER.amit,
      offerId: OFFER.tehsilAmit,
      agreedPrice: 450,
      status: 'confirmed',
      createdAt: hoursAgo(now, 36),
    },
    {
      id: 'booking-seed-grocery',
      requestId: REQUEST.grocery,
      customerId: USER.rahul,
      helperId: USER.priya,
      offerId: OFFER.groceryPriya,
      agreedPrice: 350,
      status: 'completed',
      createdAt: hoursAgo(now, 85),
      completedAt: hoursAgo(now, 46),
    },
  ]

  return {
    version: APP_DATA_VERSION,
    role: DEFAULT_ROLE,
    users: [DEMO_ACCOUNTS.customer, DEMO_ACCOUNTS.helper, ...SUPPORTING_USERS],
    requests,
    offers,
    bookings,
  }
}
