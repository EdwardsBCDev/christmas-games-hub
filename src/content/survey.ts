export interface SurveyQ {
  id: string;
  q: string;
  /** Ranked best first. `alts` are other ways people might type the same answer. */
  answers: { text: string; pts: number; alts?: string[] }[];
}

// Rankings are our best family guesses, not a real survey. Edit freely.
export const SURVEY: SurveyQ[] = [
  { id: 'sv1', q: 'Name something you’d find in a Christmas stocking', answers: [
    { text: 'Chocolate coins', pts: 32, alts: ['chocolate', 'choc coins', 'coins', 'chocolates'] },
    { text: 'Satsuma', pts: 22, alts: ['orange', 'clementine', 'tangerine', 'fruit'] },
    { text: 'Sweets', pts: 15, alts: ['candy', 'selection box'] },
    { text: 'Socks', pts: 12, alts: ['sock'] },
    { text: 'A toy', pts: 10, alts: ['toys', 'small toy', 'gift', 'present'] },
    { text: 'Nuts', pts: 5, alts: ['walnuts', 'nut'] } ] },
  { id: 'sv2', q: 'Name a Christmas film', answers: [
    { text: 'Home Alone', pts: 30 },
    { text: 'Elf', pts: 22 },
    { text: 'Love Actually', pts: 15 },
    { text: 'The Grinch', pts: 11, alts: ['grinch', 'how the grinch stole christmas'] },
    { text: 'Die Hard', pts: 8 },
    { text: 'The Muppet Christmas Carol', pts: 6, alts: ['muppet christmas carol', 'muppets', 'a christmas carol', 'christmas carol'] } ] },
  { id: 'sv3', q: 'Name something people do on Boxing Day', answers: [
    { text: 'Go shopping', pts: 30, alts: ['shopping', 'the sales', 'sales', 'shop'] },
    { text: 'Eat leftovers', pts: 24, alts: ['leftovers', 'turkey sandwiches', 'eat', 'eating'] },
    { text: 'Go for a walk', pts: 15, alts: ['walk', 'walking', 'walk the dog'] },
    { text: 'Watch football', pts: 12, alts: ['football', 'sport', 'watch sport'] },
    { text: 'Visit family', pts: 10, alts: ['family', 'see family', 'visit relatives'] },
    { text: 'Sleep', pts: 6, alts: ['nap', 'lie in', 'rest', 'relax'] } ] },
  { id: 'sv4', q: 'Name something on the plate at Christmas dinner', answers: [
    { text: 'Turkey', pts: 34 },
    { text: 'Roast potatoes', pts: 22, alts: ['potatoes', 'roasties', 'roast spuds'] },
    { text: 'Brussels sprouts', pts: 16, alts: ['sprouts', 'brussel sprouts'] },
    { text: 'Pigs in blankets', pts: 12, alts: ['pigs in blanket', 'sausages', 'chipolatas'] },
    { text: 'Stuffing', pts: 8 },
    { text: 'Gravy', pts: 5 } ] },
  { id: 'sv5', q: 'Name something families argue about at Christmas', answers: [
    { text: 'Board games', pts: 28, alts: ['games', 'monopoly', 'cheating'] },
    { text: 'The TV remote', pts: 18, alts: ['remote', 'tv', 'what to watch'] },
    { text: 'Washing up', pts: 15, alts: ['dishes', 'cleaning up', 'tidying'] },
    { text: 'Money', pts: 13, alts: ['presents', 'cost', 'spending'] },
    { text: 'Who hosts', pts: 10, alts: ['where to go', 'whose house', 'hosting'] },
    { text: 'Cooking', pts: 8, alts: ['the dinner', 'dinner', 'food'] } ] },
  { id: 'sv6', q: 'Name one of Santa’s reindeer', answers: [
    { text: 'Rudolph', pts: 40 },
    { text: 'Dasher', pts: 13 },
    { text: 'Blitzen', pts: 10 },
    { text: 'Prancer', pts: 10 },
    { text: 'Comet', pts: 9 },
    { text: 'Cupid', pts: 8 } ] },
  { id: 'sv7', q: 'Name a Christmas song', answers: [
    { text: 'All I Want for Christmas Is You', pts: 26, alts: ['all i want for christmas', 'mariah carey', 'mariah'] },
    { text: 'Last Christmas', pts: 22, alts: ['wham'] },
    { text: 'Fairytale of New York', pts: 16, alts: ['fairytale', 'the pogues', 'pogues'] },
    { text: 'Jingle Bells', pts: 14 },
    { text: 'Merry Xmas Everybody', pts: 10, alts: ['merry christmas everybody', 'slade'] },
    { text: 'Do They Know It’s Christmas?', pts: 6, alts: ['do they know its christmas', 'band aid'] } ] },
  { id: 'sv8', q: 'Name something you hang on a Christmas tree', answers: [
    { text: 'Baubles', pts: 35, alts: ['bauble', 'balls', 'ornaments', 'decorations'] },
    { text: 'Lights', pts: 25, alts: ['fairy lights'] },
    { text: 'Tinsel', pts: 15 },
    { text: 'Star', pts: 11, alts: ['a star'] },
    { text: 'Angel', pts: 8, alts: ['fairy'] },
    { text: 'Candy canes', pts: 5, alts: ['candy cane', 'chocolates'] } ] },
  { id: 'sv9', q: 'Name a board game people play at Christmas', answers: [
    { text: 'Monopoly', pts: 36 },
    { text: 'Scrabble', pts: 17 },
    { text: 'Cluedo', pts: 13, alts: ['clue'] },
    { text: 'Trivial Pursuit', pts: 12 },
    { text: 'Articulate', pts: 9 },
    { text: 'Pictionary', pts: 7 } ] },
  { id: 'sv10', q: 'Name something you find in a Christmas cracker', answers: [
    { text: 'A paper hat', pts: 38, alts: ['hat', 'crown', 'paper crown'] },
    { text: 'A joke', pts: 31, alts: ['jokes', 'bad joke'] },
    { text: 'A little toy', pts: 19, alts: ['toy', 'gift', 'trinket', 'present', 'prize'] },
    { text: 'The snap', pts: 8, alts: ['snap', 'banger'] },
    { text: 'A fortune-telling fish', pts: 4, alts: ['fish', 'fortune fish'] } ] },
  { id: 'sv11', q: 'Name something that goes wrong on Christmas Day', answers: [
    { text: 'Burning the dinner', pts: 30, alts: ['burnt turkey', 'burn the turkey', 'dinner burns', 'burnt food'] },
    { text: 'The lights stop working', pts: 18, alts: ['lights', 'fairy lights', 'fuse'] },
    { text: 'No batteries', pts: 16, alts: ['batteries', 'run out of batteries'] },
    { text: 'An argument', pts: 14, alts: ['argument', 'arguing', 'falling out', 'row'] },
    { text: 'A broken present', pts: 10, alts: ['broken toy', 'present breaks'] },
    { text: 'Too much to drink', pts: 6, alts: ['drunk', 'hangover'] } ] },
  { id: 'sv12', q: 'Name a winter sport', answers: [
    { text: 'Skiing', pts: 38, alts: ['ski'] },
    { text: 'Snowboarding', pts: 20, alts: ['snowboard'] },
    { text: 'Ice skating', pts: 16, alts: ['skating'] },
    { text: 'Ice hockey', pts: 12, alts: ['hockey'] },
    { text: 'Bobsleigh', pts: 8, alts: ['bobsled', 'sledging', 'sledge'] },
    { text: 'Curling', pts: 6 } ] },
];
