export type ThemeId =
  | 'animals'
  | 'birthdays'
  | 'heroes'
  | 'space'
  | 'movies'
  | 'food'

export type Theme = {
  id: ThemeId
  name: string
  blurb: string
  image: string
  accent: string
  /** Prefill phrases — picked at random (or swapped) when a round starts */
  starters: string[]
}

export const THEMES: Theme[] = [
  {
    id: 'animals',
    name: 'Animals',
    blurb: 'Wild, weird, and a little bit chaotic.',
    image: '/themes/animals.jpg',
    accent: '#2a9d8f',
    starters: [
      'The tiny fox quietly',
      'A sleepy panda suddenly',
      'Three wild dolphins',
      'My grumpy cat always',
      'The runaway chicken somehow',
      'An enormous whale gently',
      'Two sneaky raccoons nearly',
    ],
  },
  {
    id: 'birthdays',
    name: 'Birthdays',
    blurb: 'Cake, surprises, and party foul energy.',
    image: '/themes/birthdays.jpg',
    accent: '#e76f51',
    starters: [
      'The birthday cake almost',
      'She secretly planned a',
      'All the balloons suddenly',
      'Nobody expected the clown to',
      'The surprise party guests',
      'He opened the gift and',
      'The candles refused to',
    ],
  },
  {
    id: 'heroes',
    name: 'Heroes',
    blurb: 'Capes, quests, and dramatic entrances.',
    image: '/themes/heroes.jpg',
    accent: '#e9c46a',
    starters: [
      'The brave knight carefully',
      'Our masked hero never',
      'A glowing sword suddenly',
      'They raced toward the',
      'The sidekick accidentally',
      'A mysterious cloak floated',
      'At the final battle someone',
    ],
  },
  {
    id: 'space',
    name: 'Space',
    blurb: 'Rockets, aliens, and zero-gravity nonsense.',
    image: '/themes/space.jpg',
    accent: '#264653',
    starters: [
      'The lonely astronaut slowly',
      'A tiny alien suddenly',
      'Our rocket ship barely',
      'On the red planet everyone',
      'The broken satellite somehow',
      'Gravity vanished and then',
      'Inside the space station they',
    ],
  },
  {
    id: 'movies',
    name: 'Movies',
    blurb: 'Popcorn, plot twists, and bad sequels.',
    image: '/themes/movies.jpg',
    accent: '#c44536',
    starters: [
      'The movie villain quietly',
      'During the final scene someone',
      'The popcorn spilled when',
      'Our favorite actor somehow',
      'The plot twist revealed that',
      'Backstage the director suddenly',
      'In the middle of the credits',
    ],
  },
  {
    id: 'food',
    name: 'Food',
    blurb: 'Snacks, spices, and kitchen disasters.',
    image: '/themes/food.jpg',
    accent: '#f4a261',
    starters: [
      'The spicy taco somehow',
      'Our chef accidentally',
      'A giant pizza slowly',
      'The cookie jar mysteriously',
      'Nobody trusted the soup after',
      'At midnight the fridge',
      'She tasted the sauce and',
    ],
  },
]

export function getTheme(id: ThemeId | string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

export function starterWords(starter: string): string[] {
  return starter
    .trim()
    .split(/\s+/)
    .filter(Boolean)
}

export function pickStarter(theme: Theme, avoid?: string): string {
  const options =
    avoid && theme.starters.length > 1
      ? theme.starters.filter((s) => s !== avoid)
      : theme.starters
  return options[Math.floor(Math.random() * options.length)] ?? theme.starters[0]
}
