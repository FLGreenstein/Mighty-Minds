// The 10 skill tracks. Named after the games, never after parts of the brain,
// and shown to people as levels ("Level 14"), never as scores or percentiles.

export const TRACKS = [
  { id: 'visualMemory', name: 'Picture memory', games: 'Card Match, Where Was It?, Pattern Copy' },
  { id: 'sequenceMemory', name: 'Order memory', games: 'Light Sequence, Phone Number' },
  { id: 'listRecall', name: 'List recall', games: 'Grocery List, Names and Faces, Story Recall' },
  { id: 'focus', name: 'Focus', games: 'Follow the Cup, Quick Count, Color Says' },
  { id: 'visualSearch', name: 'Searching', games: 'Find the Target, Spot the Difference' },
  { id: 'wordFinding', name: 'Word finding', games: 'Categories, Word Search, Rhyme Time' },
  { id: 'wordBuilding', name: 'Word building', games: 'Word Builder, Word Ladder' },
  { id: 'logic', name: 'Logic', games: 'Mini Sudoku, Logic Grid, Making Change' },
  { id: 'spatial', name: 'Shapes and space', games: 'Sliding Tiles, Route Planner' },
  { id: 'speed', name: 'Speed', games: 'Only counted when timers are turned on' },
];

export const MAX_LEVEL = 20;
