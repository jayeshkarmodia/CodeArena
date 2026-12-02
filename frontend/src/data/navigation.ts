import { BarChart3, Braces, CalendarRange, FileClock, LayoutDashboard, ListOrdered, MessagesSquare, Settings2, Video } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ModuleSlug } from '../types/workspace'

export interface Module {
  slug: ModuleSlug
  name: string
  icon: LucideIcon
  group: 'Workspace' | 'Insights' | 'Preferences'
  description: string
  planned: string[]
}

export const overview = { name: 'Overview', icon: LayoutDashboard, path: '/app' }
export const modules: Module[] = [
  { slug: 'problems', name: 'Problems', icon: Braces, group: 'Workspace', description: 'Build a practice routine around a searchable library of programming problems.', planned: ['Problem statements and examples', 'Topic and difficulty filters', 'Personal solving history'] },
  { slug: 'rooms', name: 'Collaborative Rooms', icon: MessagesSquare, group: 'Workspace', description: 'Share an editor with teammates and work through a problem together.', planned: ['Private room invitations', 'Shared code and presence', 'Session history'] },
  { slug: 'interviews', name: 'Interviews', icon: Video, group: 'Workspace', description: 'Organize technical interviews around a shared problem and a structured review.', planned: ['Candidate and interviewer roles', 'Timed interview sessions', 'Private review notes'] },
  { slug: 'contests', name: 'Contests', icon: CalendarRange, group: 'Workspace', description: 'Join timed problem sets and track your progress through each round.', planned: ['Contest registration', 'Timed rounds', 'Scoring and standings'] },
  { slug: 'leaderboard', name: 'Leaderboard', icon: ListOrdered, group: 'Insights', description: 'Explore standings once evaluated submissions and contests are available.', planned: ['Contest standings', 'Ranking filters', 'Score breakdowns'] },
  { slug: 'submissions', name: 'Submissions', icon: FileClock, group: 'Insights', description: 'Review your attempts and see how each solution performed.', planned: ['Submission history', 'Evaluation verdicts', 'Test-case results'] },
  { slug: 'analytics', name: 'Analytics', icon: BarChart3, group: 'Insights', description: 'Explore your practice patterns as your solving history grows.', planned: ['Activity trends', 'Topic breakdowns', 'Difficulty progress'] },
  { slug: 'settings', name: 'Settings', icon: Settings2, group: 'Preferences', description: 'Choose your workspace appearance. Account preferences are planned for a later phase.', planned: ['Profile details', 'Notification preferences', 'Room defaults'] },
]
export const modulePath = (slug: ModuleSlug) => '/app/' + slug
