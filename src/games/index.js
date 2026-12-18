import CardMatch, { howTo as cardHow } from './CardMatch.jsx';
import WordBuilder, { howTo as wordHow } from './WordBuilder.jsx';
import FindTarget, { howTo as findHow } from './FindTarget.jsx';
import SlidingTiles, { howTo as slideHow } from './SlidingTiles.jsx';
import Jigsaw, { howTo as jigHow } from './Jigsaw.jsx';

export const GAMES = {
  'card-match': { Component: CardMatch, howTo: cardHow },
  'word-builder': { Component: WordBuilder, howTo: wordHow },
  'find-target': { Component: FindTarget, howTo: findHow },
  'sliding-tiles': { Component: SlidingTiles, howTo: slideHow },
  jigsaw: { Component: Jigsaw, howTo: jigHow },
};
