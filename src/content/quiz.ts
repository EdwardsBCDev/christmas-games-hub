export interface QuizQ {
  id: string;
  cat: 'Christmas' | 'Films & TV' | 'Music' | 'General' | 'Sport';
  q: string;
  options: [string, string, string, string];
  /** index of the right option */
  a: number;
  /** true = the easier pool, used for players who join as "Kid" */
  easy: boolean;
  note?: string;
}

// Grown-up pool
const grown: QuizQ[] = [
  { id: 'c1', cat: 'Christmas', easy: false, q: 'Which country gives London the Trafalgar Square Christmas tree every year?', options: ['Norway', 'Sweden', 'Denmark', 'Finland'], a: 0, note: 'A thank-you for Britain’s help during the Second World War.' },
  { id: 'c2', cat: 'Christmas', easy: false, q: 'Which monarch gave the first royal Christmas broadcast, in 1932?', options: ['George V', 'George VI', 'Edward VII', 'Victoria'], a: 0 },
  { id: 'c3', cat: 'Christmas', easy: false, q: 'Add up every gift in “The Twelve Days of Christmas”. How many is it?', options: ['364', '78', '144', '300'], a: 0, note: '78 is just the twelfth day. Across all twelve days it’s 364.' },
  { id: 'c4', cat: 'Christmas', easy: false, q: 'Which ballet features the Sugar Plum Fairy?', options: ['The Nutcracker', 'Swan Lake', 'Sleeping Beauty', 'Coppélia'], a: 0 },
  { id: 'c5', cat: 'Christmas', easy: false, q: 'In “A Christmas Carol”, who was Scrooge’s late business partner?', options: ['Jacob Marley', 'Bob Cratchit', 'Mr Fezziwig', 'Tiny Tim'], a: 0 },
  { id: 'c6', cat: 'Christmas', easy: false, q: 'Henry Cole sent the first commercial Christmas card in which year?', options: ['1843', '1801', '1876', '1902'], a: 0 },
  { id: 'c7', cat: 'Christmas', easy: false, q: 'Which pantomime has Widow Twankey in it?', options: ['Aladdin', 'Cinderella', 'Dick Whittington', 'Jack and the Beanstalk'], a: 0 },
  { id: 'c8', cat: 'Christmas', easy: false, q: 'Including Rudolph, how many reindeer pull Santa’s sleigh?', options: ['9', '8', '10', '12'], a: 0 },
  { id: 'c9', cat: 'Christmas', easy: false, q: 'Which of Santa’s reindeer shares a name with the Roman god of love?', options: ['Cupid', 'Comet', 'Dancer', 'Vixen'], a: 0 },
  { id: 'c10', cat: 'Christmas', easy: false, q: 'What’s traditionally hidden in a Christmas pudding for luck?', options: ['A silver coin', 'A ring', 'An almond', 'A bean'], a: 0 },
  { id: 'c11', cat: 'Christmas', easy: false, q: 'Brussels sprouts are the same species as which vegetable?', options: ['Cabbage', 'Lettuce', 'Spinach', 'Leek'], a: 0 },
  { id: 'c12', cat: 'Christmas', easy: false, q: 'Where did the tradition of bringing a Christmas tree indoors begin?', options: ['Germany', 'England', 'Norway', 'Austria'], a: 0 },
  { id: 'f1', cat: 'Films & TV', easy: false, q: 'In “Home Alone”, where is the family flying when they leave Kevin behind?', options: ['Paris', 'London', 'Rome', 'Miami'], a: 0 },
  { id: 'f2', cat: 'Films & TV', easy: false, q: 'Who plays Buddy in “Elf”?', options: ['Will Ferrell', 'Jim Carrey', 'Adam Sandler', 'Jack Black'], a: 0 },
  { id: 'f3', cat: 'Films & TV', easy: false, q: 'In “Love Actually”, Hugh Grant plays which job?', options: ['Prime Minister', 'Writer', 'Rock star', 'Teacher'], a: 0 },
  { id: 'f4', cat: 'Films & TV', easy: false, q: 'In “Die Hard”, what is the skyscraper called?', options: ['Nakatomi Plaza', 'Gennero Tower', 'Pacific Plaza', 'McClane Center'], a: 0 },
  { id: 'f5', cat: 'Films & TV', easy: false, q: 'Which film has the line “Keep the change, ya filthy animal”?', options: ['Home Alone', 'The Grinch', 'Jingle All the Way', 'Elf'], a: 0, note: 'Kevin plays it from a fake old gangster film called “Angels with Filthy Souls”.' },
  { id: 'f6', cat: 'Films & TV', easy: false, q: 'In “The Muppet Christmas Carol”, who plays Bob Cratchit?', options: ['Kermit', 'Fozzie Bear', 'Gonzo', 'Rizzo'], a: 0, note: 'Gonzo is the narrator, as Charles Dickens.' },
  { id: 'm1', cat: 'Music', easy: false, q: 'Who sings with The Pogues on “Fairytale of New York”?', options: ['Kirsty MacColl', 'Sinéad O’Connor', 'Dolores O’Riordan', 'Kate Bush'], a: 0 },
  { id: 'm2', cat: 'Music', easy: false, q: 'Which song is the best-selling single of all time?', options: ['White Christmas', 'Candle in the Wind 1997', 'Last Christmas', 'Shape of You'], a: 0, note: 'Bing Crosby’s version, according to Guinness World Records.' },
  { id: 'm3', cat: 'Music', easy: false, q: 'Who wrote “White Christmas”?', options: ['Irving Berlin', 'Cole Porter', 'George Gershwin', 'Frank Sinatra'], a: 0 },
  { id: 'm4', cat: 'Music', easy: false, q: 'Which band released “Wonderwall”?', options: ['Oasis', 'Blur', 'The Verve', 'Pulp'], a: 0 },
  { id: 'm5', cat: 'Music', easy: false, q: 'Who was the drummer in The Beatles?', options: ['Ringo Starr', 'George Harrison', 'Pete Best', 'Paul McCartney'], a: 0 },
  { id: 'm6', cat: 'Music', easy: false, q: 'Which band had a Christmas hit with “Merry Xmas Everybody”?', options: ['Slade', 'Wizzard', 'Mud', 'Sweet'], a: 0 },
  { id: 'g1', cat: 'General', easy: false, q: 'What is the capital of Australia?', options: ['Canberra', 'Sydney', 'Melbourne', 'Perth'], a: 0 },
  { id: 'g2', cat: 'General', easy: false, q: 'What is the chemical symbol for gold?', options: ['Au', 'Ag', 'Gd', 'Go'], a: 0 },
  { id: 'g3', cat: 'General', easy: false, q: 'What is the longest river in the UK?', options: ['River Severn', 'River Thames', 'River Trent', 'River Tay'], a: 0 },
  { id: 'g4', cat: 'General', easy: false, q: 'In which year did the Titanic sink?', options: ['1912', '1905', '1918', '1923'], a: 0 },
  { id: 'g5', cat: 'General', easy: false, q: 'Who painted the Mona Lisa?', options: ['Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Botticelli'], a: 0 },
  { id: 'g6', cat: 'General', easy: false, q: 'What is the largest ocean on Earth?', options: ['Pacific', 'Atlantic', 'Indian', 'Southern'], a: 0 },
  { id: 's1', cat: 'Sport', easy: false, q: 'How many players are on a rugby union team on the pitch?', options: ['15', '13', '11', '12'], a: 0 },
  { id: 's2', cat: 'Sport', easy: false, q: 'Which city hosted the 2012 Summer Olympics?', options: ['London', 'Beijing', 'Rio de Janeiro', 'Athens'], a: 0 },
  { id: 's3', cat: 'Sport', easy: false, q: 'In darts, what is the highest score from three darts?', options: ['180', '170', '150', '200'], a: 0 },
];

// Easier pool for younger players
const easy: QuizQ[] = [
  { id: 'k1', cat: 'Christmas', easy: true, q: 'What is special about Rudolph?', options: ['His red nose', 'His golden hooves', 'He can talk', 'He has wings'], a: 0 },
  { id: 'k2', cat: 'Christmas', easy: true, q: 'In the UK, what do people often leave out for Santa?', options: ['A mince pie', 'A slice of pizza', 'A bag of crisps', 'An ice lolly'], a: 0 },
  { id: 'k3', cat: 'Christmas', easy: true, q: 'Who tried to steal Christmas in the Dr Seuss story?', options: ['The Grinch', 'The Gruffalo', 'Scrooge', 'The Snowman'], a: 0 },
  { id: 'k4', cat: 'Films & TV', easy: true, q: 'What is the snowman called in “Frozen”?', options: ['Olaf', 'Sven', 'Kristoff', 'Hans'], a: 0 },
  { id: 'k5', cat: 'Christmas', easy: true, q: 'How many days are there in December?', options: ['31', '30', '28', '29'], a: 0 },
  { id: 'k6', cat: 'Christmas', easy: true, q: 'What is a baby reindeer called?', options: ['A calf', 'A kid', 'A foal', 'A cub'], a: 0 },
  { id: 'k7', cat: 'Christmas', easy: true, q: 'Where does Santa live?', options: ['The North Pole', 'The South Pole', 'Iceland', 'The Moon'], a: 0 },
  { id: 'k8', cat: 'Christmas', easy: true, q: 'What are Santa’s helpers called?', options: ['Elves', 'Gnomes', 'Fairies', 'Trolls'], a: 0 },
  { id: 'k9', cat: 'Christmas', easy: true, q: 'In “Jingle Bells”, what kind of sleigh is it?', options: ['A one-horse open sleigh', 'A two-horse red sleigh', 'A flying golden sleigh', 'A reindeer racing sleigh'], a: 0 },
  { id: 'k10', cat: 'Christmas', easy: true, q: 'What date is Boxing Day?', options: ['26 December', '24 December', '27 December', '1 January'], a: 0 },
  { id: 'k11', cat: 'General', easy: true, q: 'Which planet is known as the Red Planet?', options: ['Mars', 'Jupiter', 'Venus', 'Saturn'], a: 0 },
  { id: 'k12', cat: 'General', easy: true, q: 'How many sides does a hexagon have?', options: ['6', '5', '8', '7'], a: 0 },
  { id: 'k13', cat: 'General', easy: true, q: 'What is 7 × 8?', options: ['56', '54', '48', '63'], a: 0 },
  { id: 'k14', cat: 'General', easy: true, q: 'How many legs does a spider have?', options: ['8', '6', '10', '12'], a: 0 },
  { id: 'k15', cat: 'General', easy: true, q: 'What colour do you get if you mix blue and yellow?', options: ['Green', 'Purple', 'Orange', 'Brown'], a: 0 },
  { id: 'k16', cat: 'General', easy: true, q: 'What gas do plants take in from the air?', options: ['Carbon dioxide', 'Oxygen', 'Helium', 'Nitrogen'], a: 0 },
  { id: 'k17', cat: 'Films & TV', easy: true, q: 'Which film has a toy cowboy called Woody?', options: ['Toy Story', 'Cars', 'Up', 'Shrek'], a: 0 },
  { id: 'k18', cat: 'Films & TV', easy: true, q: 'Which film has the song “Let It Go”?', options: ['Frozen', 'Moana', 'Encanto', 'Tangled'], a: 0 },
  { id: 'k19', cat: 'General', easy: true, q: 'In “The Gruffalo”, who walks through the deep dark wood?', options: ['A mouse', 'A fox', 'A rabbit', 'An owl'], a: 0 },
  { id: 'k20', cat: 'Music', easy: true, q: 'Which of these is a Christmas song?', options: ['Jingle Bells', 'Happy Birthday', 'Twinkle Twinkle', 'Old MacDonald'], a: 0 },
];

export const QUIZ = { grown, easy };
