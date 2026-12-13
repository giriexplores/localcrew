import {
  Baby,
  Car,
  FileText,
  GraduationCap,
  HeartHandshake,
  ShoppingBag,
  Smartphone,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type CategoryDefinition = {
  id: string
  label: string
  description: string
  icon: LucideIcon
}

export const CATEGORIES = [
  {
    id: 'senior-citizen',
    label: 'Senior Citizen Assistance',
    description: 'Hospital visits, medicine pickups and a reliable hand for elders.',
    icon: HeartHandshake,
  },
  {
    id: 'child-family',
    label: 'Child and Family Assistance',
    description: 'School pickups, supervised outings and support for busy families.',
    icon: Baby,
  },
  {
    id: 'personal-admin',
    label: 'Personal and Administrative Assistance',
    description: 'Paperwork, queues, bill payments and office errands handled.',
    icon: FileText,
  },
  {
    id: 'companionship',
    label: 'Companionship',
    description: 'Friendly company for walks, conversations, events and outings.',
    icon: Users,
  },
  {
    id: 'travel-mobility',
    label: 'Travel and Mobility Assistance',
    description: 'Airport and station help, escorted travel and getting around safely.',
    icon: Car,
  },
  {
    id: 'daily-tasks',
    label: 'Daily Tasks and Errands',
    description: 'Grocery runs, deliveries, pickups and everyday to-dos.',
    icon: ShoppingBag,
  },
  {
    id: 'education',
    label: 'Education Assistance',
    description: 'Homework help, exam preparation, reading practice and skill sessions.',
    icon: GraduationCap,
  },
  {
    id: 'digital',
    label: 'Digital Assistance',
    description: 'Smartphone setup, video calls, online forms and app support.',
    icon: Smartphone,
  },
] as const satisfies readonly CategoryDefinition[]

export type Category = (typeof CATEGORIES)[number]
export type CategoryId = Category['id']

/** Type guard — useful when reading a category from URL search params. */
export function isCategoryId(value: string | null): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value)
}
