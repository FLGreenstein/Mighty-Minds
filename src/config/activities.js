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
  { id: 'light-sequence', name: 'Light Sequence', area: 'memory', tracks: ['sequenceMemory'] },
  { id: 'grocery-list', name: 'Grocery List', area: 'memory', tracks: ['listRecall'] },
  { id: 'names-faces', name: 'Names and Faces', area: 'memory', tracks: ['listRecall'] },
  { id: 'where-was-it', name: 'Where Was It?', area: 'memory', tracks: ['visualMemory'] },
  { id: 'story-recall', name: 'Story Recall', area: 'memory', tracks: ['listRecall'] },
  { id: 'pattern-copy', name: 'Pattern Copy', area: 'memory', tracks: ['visualMemory'] },
  { id: 'phone-number', name: 'Phone Number', area: 'memory', tracks: ['sequenceMemory'] },

  // Words and language
  { id: 'word-builder', name: 'Word Builder', area: 'words', tracks: ['wordBuilding'], built: true,
    blurb: 'Make as many words as you can from a set of letters.' },
  { id: 'categories', name: 'Categories', area: 'words', tracks: ['wordFinding'] },
  { id: 'word-search', name: 'Word Search', area: 'words', tracks: ['wordFinding'] },
  { id: 'missing-letter', name: 'Missing Letter', area: 'words', tracks: ['wordBuilding'] },
  { id: 'word-ladder', name: 'Word Ladder', area: 'words', tracks: ['wordBuilding'] },
  { id: 'synonym-match', name: 'Synonym Match', area: 'words', tracks: ['wordFinding'] },
  { id: 'sentence-unscramble', name: 'Sentence Unscramble', area: 'words', tracks: ['wordBuilding'] },
  { id: 'rhyme-time', name: 'Rhyme Time', area: 'words', tracks: ['wordFinding'] },

  // Attention
  { id: 'find-target', name: 'Find the Target', area: 'attention', tracks: ['visualSearch'], built: true,
    blurb: 'Look carefully and tap every shape that matches the one at the top.' },
  { id: 'spot-difference', name: 'Spot the Difference', area: 'attention', tracks: ['visualSearch'] },
  { id: 'follow-cup', name: 'Follow the Cup', area: 'attention', tracks: ['focus'] },
  { id: 'odd-one-out', name: 'Odd One Out', area: 'attention', tracks: ['visualSearch'] },
  { id: 'quick-count', name: 'Quick Count', area: 'attention', tracks: ['focus'] },
  { id: 'color-says', name: 'Color Says', area: 'attention', tracks: ['focus'] },
  { id: 'sort-it', name: 'Sort It', area: 'attention', tracks: ['focus', 'logic'] },

  // Problem solving
  { id: 'mini-sudoku', name: 'Mini Sudoku', area: 'problem', tracks: ['logic'] },
  { id: 'sliding-tiles', name: 'Sliding Tiles', area: 'problem', tracks: ['spatial'], built: true,
    blurb: 'Slide the tiles back into order, 1 to the end, with the gap last.' },
  { id: 'logic-grid', name: 'Logic Grid', area: 'problem', tracks: ['logic'] },
  { id: 'making-change', name: 'Making Change', area: 'problem', tracks: ['logic'] },
  { id: 'route-planner', name: 'Route Planner', area: 'problem', tracks: ['logic', 'spatial'] },
  { id: 'recipe-steps', name: 'Recipe Steps', area: 'problem', tracks: ['logic'] },
  { id: 'number-pyramid', name: 'Number Pyramid', area: 'problem', tracks: ['logic'] },

  // Relax puzzles (no timer, no score, no levels)
  { id: 'jigsaw', name: 'Jigsaw', area: 'relax', tracks: [], built: true,
    blurb: 'Swap the pieces to put the picture back together. Take your time.' },
  { id: 'crossword', name: 'Gentle Crossword', area: 'relax', tracks: [] },
  { id: 'coloring', name: 'Coloring', area: 'relax', tracks: [] },
  { id: 'tangram', name: 'Tangram Shapes', area: 'relax', tracks: [] },
  { id: 'pebble-garden', name: 'Pebble Garden', area: 'relax', tracks: [] },
];

export const BUILT = ACTIVITIES.filter((a) => a.built);
export const byId = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));
