// The activity bank. Every planned activity is listed so the scheduler is
// designed for the full set; only those with `built: true` are offered today.
//
// area:   memory | words | attention | problem | relax
// tracks: skill tracks this activity moves (see tracks.js). Relax puzzles move none.

export const AREAS = {
  memory: { name: 'Memory', color: '#6a4fd6' },
  words: { name: 'Words and language', color: '#2f8f6b' },
  attention: { name: 'Attention', color: '#d0640e' },
  problem: { name: 'Problem solving', color: '#2c6fb7' },
  relax: { name: 'Relax puzzles', color: '#b0477f' },
};

export const ACTIVITIES = [
  // Memory
  { id: 'card-match', name: 'Card Match', area: 'memory', tracks: ['visualMemory'], built: true,
    blurb: 'Turn over cards two at a time and find the matching pairs.' },
  { id: 'light-sequence', name: 'Light Sequence', area: 'memory', tracks: ['sequenceMemory'], built: true,
    blurb: 'Watch the pads light up, then repeat the order.' },
  { id: 'grocery-list', name: 'Grocery List', area: 'memory', tracks: ['listRecall'], built: true,
    blurb: 'Read a shopping list, then pick the items from the shelf.' },
  { id: 'names-faces', name: 'Names and Faces', area: 'memory', tracks: ['listRecall'], built: true,
    blurb: 'Meet a few people, then put names to faces.' },
  { id: 'where-was-it', name: 'Where Was It?', area: 'memory', tracks: ['visualMemory'], built: true,
    blurb: 'Remember where things sit on the shelves.' },
  { id: 'story-recall', name: 'Story Recall', area: 'memory', tracks: ['listRecall'], built: true,
    blurb: 'Read a short story, then answer questions about it.' },
  { id: 'pattern-copy', name: 'Pattern Copy', area: 'memory', tracks: ['visualMemory'], built: true,
    blurb: 'Study a pattern of squares, then rebuild it.' },
  { id: 'phone-number', name: 'Phone Number', area: 'memory', tracks: ['sequenceMemory'], built: true,
    blurb: 'Remember a phone number, then type it back.' },

  // Words and language
  { id: 'letter-hive', name: 'Letter Hive', area: 'words', tracks: [], built: true, daily: true,
    blurb: 'The daily shared word puzzle. Same letters for everyone today.' },
  { id: 'word-builder', name: 'Word Builder', area: 'words', tracks: ['wordBuilding'], built: true,
    blurb: 'Make as many words as you can from a set of letters.' },
  { id: 'categories', name: 'Categories', area: 'words', tracks: ['wordFinding'], built: true,
    blurb: 'Name as many things as you can in a category.' },
  { id: 'word-search', name: 'Word Search', area: 'relax', tracks: [], built: true,
    blurb: 'Find the hidden words in a themed grid.' },
  { id: 'missing-letter', name: 'Missing Letter', area: 'words', tracks: ['wordBuilding'], built: true,
    blurb: 'Fill in the missing letters to make a word.' },
  { id: 'word-ladder', name: 'Word Ladder', area: 'words', tracks: ['wordBuilding'], built: true,
    blurb: 'Change one letter at a time to climb from word to word.' },
  { id: 'synonym-match', name: 'Synonym Match', area: 'words', tracks: ['wordFinding'], built: true,
    blurb: 'Match words that mean the same thing.' },
  { id: 'sentence-unscramble', name: 'Sentence Unscramble', area: 'words', tracks: ['wordBuilding'], built: true,
    blurb: 'Put the words of a familiar saying back in order.' },
  { id: 'rhyme-time', name: 'Rhyme Time', area: 'words', tracks: ['wordFinding'], built: true,
    blurb: 'Pick out the words that rhyme.' },

  // Attention
  { id: 'find-target', name: 'Find the Target', area: 'attention', tracks: ['visualSearch'], built: true,
    blurb: 'Look carefully and tap every shape that matches the one at the top.' },
  { id: 'spot-difference', name: 'Spot the Difference', area: 'attention', tracks: ['visualSearch'] },
  { id: 'follow-cup', name: 'Follow the Cup', area: 'attention', tracks: ['focus'], built: true,
    blurb: 'Keep your eye on the cup with the ball.' },
  { id: 'odd-one-out', name: 'Odd One Out', area: 'attention', tracks: ['visualSearch'], built: true,
    blurb: 'Find the one symbol that is different.' },
  { id: 'quick-count', name: 'Quick Count', area: 'attention', tracks: ['focus'], built: true,
    blurb: 'Count every symbol of one kind.' },
  { id: 'color-says', name: 'Color Says', area: 'attention', tracks: ['focus'], built: true,
    blurb: 'Tap the ink color or the word. Read carefully.' },
  { id: 'sort-it', name: 'Sort It', area: 'attention', tracks: ['focus', 'logic'], built: true,
    blurb: 'Sort cards by a rule that sometimes changes.' },

  // Problem solving
  { id: 'mini-sudoku', name: 'Mini Sudoku', area: 'problem', tracks: ['logic'], built: true,
    blurb: 'Fill the grid so each row, column and box has every number.' },
  { id: 'sliding-tiles', name: 'Sliding Tiles', area: 'problem', tracks: ['spatial'], built: true,
    blurb: 'Slide the tiles back into order, 1 to the end, with the gap last.' },
  { id: 'logic-grid', name: 'Logic Grid', area: 'problem', tracks: ['logic'] },
  { id: 'making-change', name: 'Making Change', area: 'problem', tracks: ['logic'], built: true,
    blurb: 'Work the till and give the right change.' },
  { id: 'route-planner', name: 'Route Planner', area: 'problem', tracks: ['logic', 'spatial'], built: true,
    blurb: 'Plan the shortest trip around your errands.' },
  { id: 'recipe-steps', name: 'Recipe Steps', area: 'problem', tracks: ['logic'], built: true,
    blurb: 'Put the steps of an everyday task in order.' },
  { id: 'number-pyramid', name: 'Number Pyramid', area: 'problem', tracks: ['logic'], built: true,
    blurb: 'Each block is the sum of the two below. Fill in the gaps.' },

  // Relax puzzles (no timer, no score, no levels)
  { id: 'jigsaw', name: 'Jigsaw', area: 'relax', tracks: [], built: true,
    blurb: 'Swap the pieces to put the picture back together. Take your time.' },
  { id: 'crossword', name: 'Gentle Crossword', area: 'relax', tracks: [] },
  { id: 'coloring', name: 'Coloring', area: 'relax', tracks: [], built: true,
    blurb: 'Fill a pattern with colors you choose.' },
  { id: 'tangram', name: 'Tangram Shapes', area: 'relax', tracks: [] },
  { id: 'pebble-garden', name: 'Pebble Garden', area: 'relax', tracks: [] },
];

export const BUILT = ACTIVITIES.filter((a) => a.built);
// Activities the daily planner rotates through (the shared daily puzzle sits outside it).
export const ROTATION = BUILT.filter((a) => !a.daily);
export const byId = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));
