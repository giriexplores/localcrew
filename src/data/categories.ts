import {
  Baby,
  Car,
  FileText,
  GraduationCap,
  HeartHandshake,
  Shapes,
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
  /** Shown in the homepage "Popular categories" grid. */
  featured: boolean
}

/** Every category a request can belong to. Single source of truth. */
export const REQUEST_CATEGORIES = [
  {
    id: 'senior-citizen',
    label: 'Senior Citizen Assistance',
    description: 'Hospital visits, medicine pickups and a reliable hand for elders.',
    icon: HeartHandshake,
    featured: true,
  },
  {
    id: 'child-family',
    label: 'Child and Family Assistance',
    description: 'School pickups, supervised outings and support for busy families.',
    icon: Baby,
    featured: true,
  },
  {
    id: 'personal-admin',
    label: 'Personal and Administrative Assistance',
    description: 'Paperwork, queues, bill payments and office errands handled.',
    icon: FileText,
    featured: true,
  },
  {
    id: 'companionship',
    label: 'Companionship',
    description: 'Friendly company for walks, conversations, events and outings.',
    icon: Users,
    featured: true,
  },
  {
    id: 'travel-mobility',
    label: 'Travel and Mobility Assistance',
    description: 'Airport and station help, escorted travel and getting around safely.',
    icon: Car,
    featured: true,
  },
  {
    id: 'education',
    label: 'Education and Knowledge Assistance',
    description: 'Homework help, exam preparation, reading practice and skill sessions.',
    icon: GraduationCap,
    featured: true,
  },
  {
    id: 'daily-tasks',
    label: 'Daily Tasks and Errands',
    description: 'Grocery runs, deliveries, pickups and everyday to-dos.',
    icon: ShoppingBag,
    featured: true,
  },
  {
    id: 'digital',
    label: 'Digital and Technology Assistance',
    description: 'Smartphone setup, video calls, online forms and app support.',
    icon: Smartphone,
    featured: true,
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Something else? Describe it clearly and helpers will tell you if they can assist.',
    icon: Shapes,
    featured: false,
  },
] as const satisfies readonly CategoryDefinition[]

export type Category = (typeof REQUEST_CATEGORIES)[number]
export type CategoryId = Category['id']

/** Categories featured on the homepage (excludes "Other"). */
export const CATEGORIES: readonly Category[] = REQUEST_CATEGORIES.filter(
  (category) => category.featured,
)

/** Type guard, useful when reading a category from URL params or storage. */
export function isCategoryId(value: unknown): value is CategoryId {
  return REQUEST_CATEGORIES.some((category) => category.id === value)
}

export function getCategory(id: CategoryId): Category | undefined {
  return REQUEST_CATEGORIES.find((category) => category.id === id)
}
