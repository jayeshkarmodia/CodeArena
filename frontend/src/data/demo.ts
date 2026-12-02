import type { Difficulty } from '../types/workspace'

export const room = {
  name: 'Pair programming',
  branch: 'main',
  members: [
    { name: 'Alex Chen', initials: 'AC', role: 'Driver', color: 'mint' },
    { name: 'Mira Patel', initials: 'MP', role: 'Navigator', color: 'violet' },
  ],
  files: [
    { name: 'two_sum.py', type: 'Python', lines: [
      '# Find two indices that sum to the target',
      'def two_sum(nums: list[int], target: int):',
      '    seen = {}',
      '',
      '    for i, num in enumerate(nums):',
      '        complement = target - num',
      '        if complement in seen:',
      '            return [seen[complement], i]',
      '        seen[num] = i',
      '    return []',
    ] },
    { name: 'test_cases.json', type: 'JSON', lines: [
      '{', '  "nums": [2, 7, 11, 15],', '  "target": 9,', '  "expected": [0, 1]', '}',
    ] },
  ],
}

export const progress: { difficulty: Difficulty; count: number; goal: number }[] = [
  { difficulty: 'Easy', count: 24, goal: 40 },
  { difficulty: 'Medium', count: 17, goal: 40 },
  { difficulty: 'Hard', count: 7, goal: 20 },
]
export const recent = [
  { name: 'Two Sum', difficulty: 'Easy', result: 'Accepted', language: 'Python', when: 'Nov 28' },
  { name: 'Merge Intervals', difficulty: 'Medium', result: 'Accepted', language: 'Java', when: 'Nov 27' },
  { name: 'Word Ladder', difficulty: 'Hard', result: 'Wrong answer', language: 'C++', when: 'Nov 26' },
  { name: 'Valid Parentheses', difficulty: 'Easy', result: 'Accepted', language: 'Java', when: 'Nov 25' },
] as const
export const challenge = { name: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', topic: 'Sliding window' }
export const contests = [
  { day: '05', month: 'DEC', name: 'Weekly Sprint', detail: 'Saturday · 60 minutes' },
  { day: '12', month: 'DEC', name: 'Algorithm Circuit', detail: 'Saturday · 90 minutes' },
]

// A fixed seed keeps dates and daily counts stable across visits.
let activitySeed = 42
export const activity = Array.from({ length: 26 * 7 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 4, 31 + index))
  activitySeed = activitySeed * 16807 % 2147483647
  const bucket = activitySeed % 100
  const count = [42, 65, 82, 93].filter(threshold => bucket >= threshold).length
  // The recent-submissions fixture shows one attempt on each of the last four days.
  return { date, count: index >= 178 ? Math.max(count, 1) : count }
})
