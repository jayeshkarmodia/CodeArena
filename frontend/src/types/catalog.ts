export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'
export interface Problem { number: number; slug: string; title: string; difficulty: Difficulty; topics: string[] }
export interface ProblemPage { items: Problem[]; total: number; page: number; size: number }
export interface CatalogStats { total: number; easy: number; medium: number; hard: number }
export interface Topic { slug: string; name: string; count: number }
export interface Example { input: string; output: string; explanation: string }
export type Language = 'cpp' | 'java' | 'python'
export interface Detail {
  problem: Problem; description: string; inputFormat: string; outputFormat: string; constraints: string
  timeMs: number; memoryMb: number; examples: Example[]; starters: {language: Language; source: string}[]
  previous: string | null; next: string | null
}
