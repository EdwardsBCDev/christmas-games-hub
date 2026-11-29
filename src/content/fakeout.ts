export interface FakeQ {
  id: string;
  /** Use ___ where the answer goes. */
  q: string;
  answer: string;
  alts?: string[];
}

// All true. Players invent believable fake answers, then try to spot the real one.
export const FAKEOUT: FakeQ[] = [
  { id: 'fo1', q: 'A group of flamingos is called a ___.', answer: 'flamboyance' },
  { id: 'fo2', q: 'The national animal of Scotland is the ___.', answer: 'unicorn' },
  { id: 'fo3', q: 'Wombat poo is shaped like ___.', answer: 'cubes', alts: ['cube', 'dice'] },
  { id: 'fo4', q: 'The dot on top of a lowercase “i” is called a ___.', answer: 'tittle' },
  { id: 'fo5', q: 'In Japan, a hugely popular Christmas dinner is ___.', answer: 'KFC', alts: ['kentucky fried chicken', 'fried chicken'] },
  { id: 'fo6', q: 'An octopus has ___ hearts.', answer: 'three', alts: ['3'] },
  { id: 'fo7', q: 'The plastic tip on the end of a shoelace is called an ___.', answer: 'aglet' },
  { id: 'fo8', q: 'A baby puffin is called a ___.', answer: 'puffling' },
  { id: 'fo9', q: 'On Christmas Eve in Norway, people traditionally hide their ___ so witches can’t steal them.', answer: 'brooms', alts: ['broom', 'broomsticks'] },
  { id: 'fo10', q: 'A day on Venus is longer than a ___ on Venus.', answer: 'year' },
  { id: 'fo11', q: 'Sea otters hold ___ while they sleep so they don’t drift apart.', answer: 'hands', alts: ['paws'] },
  { id: 'fo12', q: 'Some of the ashes of the man who designed the Pringles tube were buried in a ___.', answer: 'Pringles can', alts: ['pringles tube', 'pringles', 'can'] },
  { id: 'fo13', q: 'Mince pies were originally filled with ___.', answer: 'meat', alts: ['minced meat', 'mutton', 'beef'] },
  { id: 'fo14', q: 'Rudolph the Red-Nosed Reindeer was invented in 1939 to advertise a ___.', answer: 'department store', alts: ['shop', 'store'] },
  { id: 'fo15', q: 'Bananas are technically a kind of ___.', answer: 'berry', alts: ['berries'] },
  { id: 'fo16', q: 'In Catalonia, children hit a Christmas log called Caga Tió until it ___ out presents.', answer: 'poos', alts: ['poops', 'craps'] },
  { id: 'fo17', q: 'Honey found in ancient Egyptian tombs was still ___.', answer: 'edible', alts: ['eatable', 'good to eat', 'fine'] },
  { id: 'fo18', q: 'The Eiffel Tower gets about 15cm taller in the ___.', answer: 'summer', alts: ['heat', 'hot weather'] },
  { id: 'fo19', q: 'Christmas was banned in England in the 1640s and 1650s by the ___.', answer: 'Puritans', alts: ['puritan', 'puritan parliament', 'oliver cromwell', 'cromwell'] },
  { id: 'fo20', q: 'Cows are calmer when they’re with their ___.', answer: 'best friend', alts: ['best friends', 'friend', 'friends'] },
];
