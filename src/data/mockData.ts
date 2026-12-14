/**
 * ==========================================================================
 *  FICTIONAL SAMPLE DATA
 *  Every person, neighbourhood, building, hospital, office, rating and
 *  conversation below is invented for demonstration purposes. City names
 *  are used only for realism. Email addresses use the reserved
 *  example.com domain (RFC 2606) and cannot reach anyone. No phone numbers,
 *  street addresses or other real contact details are included.
 * ==========================================================================
 */
import { APP_DATA_VERSION } from '../types'
import type {
  AppData,
  AssistanceRequest,
  Booking,
  HelperProfile,
  Offer,
  User,
  UserRole,
} from '../types'

export const SAMPLE_DATA_NOTICE =
  'All people, places, ratings and activity in this demo are fictional sample data.'

/* ------------------------------------------------------------------ */
/* Demo accounts (IDs must stay stable: stored data depends on them)   */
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

/* ------------------------------------------------------------------ */
/* Stable, unique seed IDs                                             */
/* ------------------------------------------------------------------ */

const USER = {
  // Customers
  rahul: DEMO_USER_IDS.customer,
  kavita: 'user-seed-kavita-malhotra',
  arjun: 'user-seed-arjun-mehta',
  pooja: 'user-seed-pooja-bansal',
  // Helpers
  amit: DEMO_USER_IDS.helper,
  sneha: 'user-seed-sneha-rawat',
  harpreet: 'user-seed-harpreet-gill',
  farhan: 'user-seed-farhan-qureshi',
  meenal: 'user-seed-meenal-joshi',
} as const

const REQUEST = {
  hospital: 'req-seed-hospital-accompaniment',
  grocery: 'req-seed-grocery-shopping',
  documents: 'req-seed-government-documents',
  airport: 'req-seed-airport-assistance',
  smartphone: 'req-seed-smartphone-setup',
  school: 'req-seed-school-pickup',
  tuition: 'req-seed-maths-revision',
  station: 'req-seed-station-luggage',
  medicines: 'req-seed-medicine-collection',
} as const

const OFFER = {
  hospitalSneha: 'offer-seed-hospital-sneha',
  hospitalHarpreet: 'offer-seed-hospital-harpreet',
  documentsFarhan: 'offer-seed-documents-farhan',
  smartphoneAmit: 'offer-seed-smartphone-amit',
  groceryAmit: 'offer-seed-grocery-amit',
  grocerySneha: 'offer-seed-grocery-sneha',
  stationHarpreet: 'offer-seed-station-harpreet',
  stationAmit: 'offer-seed-station-amit',
  medicinesAmit: 'offer-seed-medicines-amit',
} as const

const BOOKING = {
  grocery: 'booking-seed-grocery',
  station: 'booking-seed-station',
  medicines: 'booking-seed-medicines',
} as const

/* ------------------------------------------------------------------ */
/* Fictional people                                                    */
/* ------------------------------------------------------------------ */

const SAMPLE_CUSTOMERS: readonly User[] = [
  {
    id: USER.kavita,
    name: 'Kavita Malhotra',
    email: 'kavita.demo@example.com',
    role: 'customer',
    avatar: 'KM',
    location: 'Delhi',
  },
  {
    id: USER.arjun,
    name: 'Arjun Mehta',
    email: 'arjun.demo@example.com',
    role: 'customer',
    avatar: 'AM',
    location: 'Gurugram',
  },
  {
    id: USER.pooja,
    name: 'Pooja Bansal',
    email: 'pooja.demo@example.com',
    role: 'customer',
    avatar: 'PB',
    location: 'Panipat',
  },
]

const SAMPLE_HELPERS: readonly User[] = [
  {
    id: USER.sneha,
    name: 'Sneha Rawat',
    email: 'sneha.demo@example.com',
    role: 'helper',
    avatar: 'SR',
    location: 'Panipat',
  },
  {
    id: USER.harpreet,
    name: 'Harpreet Gill',
    email: 'harpreet.demo@example.com',
    role: 'helper',
    avatar: 'HG',
    location: 'Panipat',
  },
  {
    id: USER.farhan,
    name: 'Farhan Qureshi',
    email: 'farhan.demo@example.com',
    role: 'helper',
    avatar: 'FQ',
    location: 'Delhi',
  },
  {
    id: USER.meenal,
    name: 'Meenal Joshi',
    email: 'meenal.demo@example.com',
    role: 'helper',
    avatar: 'MJ',
    location: 'Gurugram',
  },
]

/**
 * Illustrative helper profiles (static demo content, not persisted).
 * Ratings and review counts are invented and do not reflect real reviews.
 */
export const HELPER_PROFILES: readonly HelperProfile[] = [
  {
    userId: USER.amit,
    introduction:
      'Patient, tech-friendly helper who enjoys making everyday tasks easier for families and seniors.',
    experience: '3 years helping neighbours with phones, online forms, bill payments and errands.',
    skills: ['Smartphone setup', 'Online forms', 'Errands', 'Grocery runs'],
    languages: ['Hindi', 'English', 'Haryanvi'],
    rating: 4.8,
    reviewCount: 36,
  },
  {
    userId: USER.sneha,
    introduction:
      'Caring and calm companion for elders, especially during hospital visits and check-ups.',
    experience: '4 years as a home caregiver. First-aid trained. Comfortable with hospital registration.',
    skills: ['Senior care', 'Hospital visits', 'Medicine pickup', 'Companionship'],
    languages: ['Hindi', 'English', 'Punjabi'],
    rating: 4.9,
    reviewCount: 58,
  },
  {
    userId: USER.harpreet,
    introduction:
      'Reliable and punctual. I own a car and help people get where they need to be safely.',
    experience: '6 years of driving and travel assistance, including station and airport drop-offs.',
    skills: ['Travel assistance', 'Luggage help', 'Driving', 'Mobility support'],
    languages: ['Punjabi', 'Hindi', 'English'],
    rating: 4.7,
    reviewCount: 41,
  },
  {
    userId: USER.farhan,
    introduction:
      'Organised and detail-oriented. I make paperwork and government office visits less stressful.',
    experience: '5 years helping families with certificates, applications and record-office queues.',
    skills: ['Documentation', 'Form filling', 'Office visits', 'Appointment booking'],
    languages: ['Hindi', 'Urdu', 'English'],
    rating: 4.8,
    reviewCount: 29,
  },
  {
    userId: USER.meenal,
    introduction:
      'Friendly helper for travel days and study sessions. Clear communicator with lots of patience.',
    experience: '3 years of airport assistance for senior travellers and 2 years of maths tutoring.',
    skills: ['Airport assistance', 'Tutoring', 'Travel planning', 'Companionship'],
    languages: ['Hindi', 'English', 'Marathi'],
    rating: 4.6,
    reviewCount: 22,
  },
]

export function getHelperProfile(userId: string): HelperProfile | undefined {
  return HELPER_PROFILES.find((profile) => profile.userId === userId)
}

/* ------------------------------------------------------------------ */
/* Date helpers: seed dates are relative so the demo never looks stale  */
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

/** Development safety net: warns if two seed entities ever share an ID. */
function warnOnDuplicateIds(data: AppData): void {
  const groups = {
    users: data.users,
    requests: data.requests,
    offers: data.offers,
    bookings: data.bookings,
  }

  for (const [group, items] of Object.entries(groups)) {
    const seen = new Set<string>()
    for (const item of items) {
      if (seen.has(item.id)) console.warn(`[Mobicrew] Duplicate seed ID in ${group}: ${item.id}`)
      seen.add(item.id)
    }
  }
}

/* ------------------------------------------------------------------ */
/* Seed                                                                */
/* ------------------------------------------------------------------ */

/**
 * Builds a fresh copy of the fictional demo dataset.
 * Called only on first launch, after invalid storage, or on "Reset demo data".
 * Existing saved data is never replaced by this function (see utils/storage.ts).
 */
export function createSeedData(now: Date = new Date()): AppData {
  const requests: AssistanceRequest[] = [
    /* ----- Rahul (demo customer) ----- */
    {
      id: REQUEST.hospital,
      customerId: USER.rahul,
      title: 'Accompany my father to his hospital appointment',
      description:
        'My father (74) has a cardiology follow-up at Lifeline Care Hospital. I need someone patient to travel with him, help with registration and billing, wait during the consultation and bring him home safely.',
      category: 'senior-citizen',
      location: 'Amaltas Residency, Panipat',
      date: dateInDays(now, 2),
      time: '10:00',
      duration: 3,
      budget: 700,
      additionalInstructions:
        'He walks slowly and prefers Hindi. His medical file will be ready at home. Please share updates with me through the app.',
      status: 'open',
      createdAt: hoursAgo(now, 6),
    },
    {
      id: REQUEST.smartphone,
      customerId: USER.rahul,
      title: 'Smartphone setup for my mother (senior citizen)',
      description:
        'My mother (68) has her first smartphone. Please transfer her contacts, set up WhatsApp and video calls, enlarge the text, and patiently teach her the basics she will use every day.',
      category: 'digital',
      location: 'Amaltas Residency, Panipat',
      date: dateInDays(now, 3),
      time: '16:00',
      duration: 1.5,
      budget: 400,
      additionalInstructions: 'Please do not set up any payment apps. She would like a short written cheat sheet.',
      status: 'open',
      createdAt: hoursAgo(now, 20),
    },
    {
      id: REQUEST.grocery,
      customerId: USER.rahul,
      title: 'Grocery shopping assistance for my parents',
      description:
        'Weekly grocery shopping for my parents from the local market using their list, then delivering and unpacking everything at home. Grocery costs are reimbursed separately.',
      category: 'daily-tasks',
      location: 'Amaltas Residency, Panipat',
      date: dateInDays(now, 1),
      time: '10:30',
      duration: 1.5,
      budget: 300,
      additionalInstructions: 'Keep the bill. Fresh vegetables are preferred over packaged ones.',
      status: 'booked',
      createdAt: hoursAgo(now, 50),
    },
    {
      id: REQUEST.medicines,
      customerId: USER.rahul,
      title: 'Collect monthly medicines for my parents',
      description:
        'Pick up the monthly prescription order from the pharmacy and deliver it to my parents. Prescription copies will be shared in advance.',
      category: 'daily-tasks',
      location: 'Amaltas Residency, Panipat',
      date: dateInDays(now, -3),
      time: '11:00',
      duration: 1,
      budget: 250,
      additionalInstructions: '',
      status: 'completed',
      createdAt: hoursAgo(now, 120),
    },

    /* ----- Other fictional customers ----- */
    {
      id: REQUEST.documents,
      customerId: USER.kavita,
      title: 'Government documentation assistance at the records office',
      description:
        'I need help getting a certified copy of a birth certificate. Help with filling in the application form, attaching the right documents, waiting in the queue and collecting the receipt.',
      category: 'personal-admin',
      location: 'Kamal Vihar Records Office, Delhi',
      date: dateInDays(now, 3),
      time: '10:30',
      duration: 2.5,
      budget: 500,
      additionalInstructions: 'An authorisation letter and photocopies of ID will be provided. The office closes for lunch at 1 PM.',
      status: 'open',
      createdAt: hoursAgo(now, 9),
    },
    {
      id: REQUEST.airport,
      customerId: USER.arjun,
      title: 'Airport assistance for my elderly parents',
      description:
        'My parents (70 and 72) are flying for the first time. Travel with them by cab from home to the airport, help with check-in and luggage, arrange the wheelchair service and stay with them until security.',
      category: 'travel-mobility',
      location: 'Palm Crest Towers, Gurugram',
      date: dateInDays(now, 5),
      time: '05:30',
      duration: 4,
      budget: 1000,
      additionalInstructions: 'The cab is booked and paid for separately. Two check-in bags and one cabin bag.',
      status: 'open',
      createdAt: hoursAgo(now, 3),
    },
    {
      id: REQUEST.tuition,
      customerId: USER.arjun,
      title: 'Maths revision sessions for a Class 8 student',
      description:
        'Two hours of revision on algebra and geometry before mid-term exams. Practice questions and simple explanations are more useful than lectures.',
      category: 'education',
      location: 'Palm Crest Towers, Gurugram',
      date: dateInDays(now, 4),
      time: '17:00',
      duration: 2,
      budget: 600,
      additionalInstructions: '',
      status: 'open',
      createdAt: hoursAgo(now, 30),
    },
    {
      id: REQUEST.school,
      customerId: USER.pooja,
      title: 'School pickup for my two children',
      description:
        'Pick up my children (8 and 11) from school and walk them home, about 1.5 km. I need someone dependable and punctual for this one day.',
      category: 'child-family',
      location: 'Chandan Vihar, Panipat',
      date: dateInDays(now, 1),
      time: '13:30',
      duration: 1,
      budget: 400,
      additionalInstructions: 'The school will check the pickup authorisation I share with the accepted helper.',
      status: 'open',
      createdAt: hoursAgo(now, 12),
    },
    {
      id: REQUEST.station,
      customerId: USER.pooja,
      title: 'Help with luggage at the railway station',
      description:
        'My aunt is travelling with two heavy suitcases. Need help reaching the station, carrying luggage, finding the platform and boarding the train.',
      category: 'travel-mobility',
      location: 'Railway Station, Panipat',
      date: dateInDays(now, 2),
      time: '06:30',
      duration: 2,
      budget: 450,
      additionalInstructions: 'The train departs at 7:20 AM.',
      status: 'booked',
      createdAt: hoursAgo(now, 44),
    },
  ]

  const offers: Offer[] = [
    /* Open request with two pending offers: Rahul can compare and accept */
    {
      id: OFFER.hospitalSneha,
      requestId: REQUEST.hospital,
      helperId: USER.sneha,
      proposedPrice: 700,
      introduction:
        'Namaste! I regularly accompany seniors to hospital check-ups and will handle registration, billing and pharmacy pickup so your father can relax.',
      experience: '4 years as a home caregiver. First-aid trained and familiar with hospital procedures.',
      status: 'pending',
      createdAt: hoursAgo(now, 5),
    },
    {
      id: OFFER.hospitalHarpreet,
      requestId: REQUEST.hospital,
      helperId: USER.harpreet,
      proposedPrice: 650,
      introduction:
        'Happy to help. I have a car, so I can drive your father both ways and stay with him throughout the appointment.',
      experience: '6 years of driving and mobility assistance for senior passengers.',
      status: 'pending',
      createdAt: hoursAgo(now, 2),
    },

    /* Amit's pending offer: Rahul can accept it to create a second booking */
    {
      id: OFFER.smartphoneAmit,
      requestId: REQUEST.smartphone,
      helperId: USER.amit,
      proposedPrice: 350,
      introduction:
        'I set up phones for elderly relatives often and explain things slowly with written notes. I can also make the text larger and simplify the home screen.',
      experience: '3 years of helping neighbours with smartphones, video calls and online forms.',
      status: 'pending',
      createdAt: hoursAgo(now, 14),
    },

    /* Pending offer from another helper on another customer's request */
    {
      id: OFFER.documentsFarhan,
      requestId: REQUEST.documents,
      helperId: USER.farhan,
      proposedPrice: 450,
      introduction:
        'I know the certificate application process well and can complete everything in one visit, including checking your documents beforehand.',
      experience: '5 years of helping families with certificates, applications and record-office visits.',
      status: 'pending',
      createdAt: hoursAgo(now, 7),
    },

    /* Booked request: Amit accepted, Sneha rejected */
    {
      id: OFFER.groceryAmit,
      requestId: REQUEST.grocery,
      helperId: USER.amit,
      proposedPrice: 300,
      introduction:
        'I live nearby and shop at the same market every week. I will send a photo of the bill and unpack everything for your parents.',
      experience: 'Regular grocery runs and errands for four families in the area.',
      status: 'accepted',
      createdAt: hoursAgo(now, 46),
    },
    {
      id: OFFER.grocerySneha,
      requestId: REQUEST.grocery,
      helperId: USER.sneha,
      proposedPrice: 320,
      introduction: 'Glad to help your parents with their weekly shopping and check if they need anything else.',
      experience: 'Assists several senior households with daily errands.',
      status: 'rejected',
      createdAt: hoursAgo(now, 45),
    },

    /* Booked request for another customer: Harpreet accepted, Amit rejected */
    {
      id: OFFER.stationHarpreet,
      requestId: REQUEST.station,
      helperId: USER.harpreet,
      proposedPrice: 450,
      introduction: 'I can pick your aunt up by car, carry the luggage and make sure she is seated before the train leaves.',
      experience: 'Frequent station and airport drop-offs with luggage assistance.',
      status: 'accepted',
      createdAt: hoursAgo(now, 40),
    },
    {
      id: OFFER.stationAmit,
      requestId: REQUEST.station,
      helperId: USER.amit,
      proposedPrice: 400,
      introduction: 'Available early in the morning and happy to carry the luggage and find the right coach.',
      experience: 'Has helped relatives and neighbours with train journeys many times.',
      status: 'rejected',
      createdAt: hoursAgo(now, 39),
    },

    /* Completed history */
    {
      id: OFFER.medicinesAmit,
      requestId: REQUEST.medicines,
      helperId: USER.amit,
      proposedPrice: 250,
      introduction: 'I can collect the medicines on the way and double-check the order against the prescription.',
      experience: 'Regular pharmacy pickups for seniors in the neighbourhood.',
      status: 'accepted',
      createdAt: hoursAgo(now, 110),
    },
  ]

  const bookings: Booking[] = [
    {
      id: BOOKING.grocery,
      requestId: REQUEST.grocery,
      customerId: USER.rahul,
      helperId: USER.amit,
      offerId: OFFER.groceryAmit,
      agreedPrice: 300,
      status: 'confirmed',
      createdAt: hoursAgo(now, 36),
    },
    {
      id: BOOKING.station,
      requestId: REQUEST.station,
      customerId: USER.pooja,
      helperId: USER.harpreet,
      offerId: OFFER.stationHarpreet,
      agreedPrice: 450,
      status: 'confirmed',
      createdAt: hoursAgo(now, 30),
    },
    {
      id: BOOKING.medicines,
      requestId: REQUEST.medicines,
      customerId: USER.rahul,
      helperId: USER.amit,
      offerId: OFFER.medicinesAmit,
      agreedPrice: 250,
      status: 'completed',
      createdAt: hoursAgo(now, 100),
      completedAt: hoursAgo(now, 70),
    },
  ]

  const data: AppData = {
    version: APP_DATA_VERSION,
    role: DEFAULT_ROLE,
    users: [DEMO_ACCOUNTS.customer, DEMO_ACCOUNTS.helper, ...SAMPLE_CUSTOMERS, ...SAMPLE_HELPERS],
    requests,
    offers,
    bookings,
  }

  if (import.meta.env.DEV) warnOnDuplicateIds(data)

  return data
}
