// Every playable activity: id → component and its "How to play" text.
import * as CardMatch from './CardMatch.jsx';
import * as LightSequence from './LightSequence.jsx';
import * as PhoneNumber from './PhoneNumber.jsx';
import * as PatternCopy from './PatternCopy.jsx';
import * as GroceryList from './GroceryList.jsx';
import * as LetterHive from './LetterHive.jsx';
import * as WordBuilder from './WordBuilder.jsx';
import * as MissingLetter from './MissingLetter.jsx';
import * as WordLadder from './WordLadder.jsx';
import * as FindTarget from './FindTarget.jsx';
import * as OddOneOut from './OddOneOut.jsx';
import * as ColorSays from './ColorSays.jsx';
import * as QuickCount from './QuickCount.jsx';
import * as SlidingTiles from './SlidingTiles.jsx';
import * as MiniSudoku from './MiniSudoku.jsx';
import * as MakingChange from './MakingChange.jsx';
import * as NumberPyramid from './NumberPyramid.jsx';
import * as Jigsaw from './Jigsaw.jsx';
import * as Coloring from './Coloring.jsx';
import * as WordSearch from './WordSearch.jsx';
import * as WhereWasIt from './WhereWasIt.jsx';
import * as NamesFaces from './NamesFaces.jsx';
import * as StoryRecall from './StoryRecall.jsx';
import * as Categories from './Categories.jsx';
import * as SynonymMatch from './SynonymMatch.jsx';
import * as SentenceUnscramble from './SentenceUnscramble.jsx';
import * as RhymeTime from './RhymeTime.jsx';
import * as FollowCup from './FollowCup.jsx';
import * as SortIt from './SortIt.jsx';
import * as RoutePlanner from './RoutePlanner.jsx';
import * as RecipeSteps from './RecipeSteps.jsx';

const entry = (m) => ({ Component: m.default, howTo: m.howTo });

export const GAMES = {
  'card-match': entry(CardMatch),
  'light-sequence': entry(LightSequence),
  'phone-number': entry(PhoneNumber),
  'pattern-copy': entry(PatternCopy),
  'grocery-list': entry(GroceryList),
  'letter-hive': entry(LetterHive),
  'word-builder': entry(WordBuilder),
  'missing-letter': entry(MissingLetter),
  'word-ladder': entry(WordLadder),
  'find-target': entry(FindTarget),
  'odd-one-out': entry(OddOneOut),
  'color-says': entry(ColorSays),
  'quick-count': entry(QuickCount),
  'sliding-tiles': entry(SlidingTiles),
  'mini-sudoku': entry(MiniSudoku),
  'making-change': entry(MakingChange),
  'number-pyramid': entry(NumberPyramid),
  jigsaw: entry(Jigsaw),
  coloring: entry(Coloring),
  'word-search': entry(WordSearch),
  'where-was-it': entry(WhereWasIt),
  'names-faces': entry(NamesFaces),
  'story-recall': entry(StoryRecall),
  'categories': entry(Categories),
  'synonym-match': entry(SynonymMatch),
  'sentence-unscramble': entry(SentenceUnscramble),
  'rhyme-time': entry(RhymeTime),
  'follow-cup': entry(FollowCup),
  'sort-it': entry(SortIt),
  'route-planner': entry(RoutePlanner),
  'recipe-steps': entry(RecipeSteps),
};
