// Word lists and short texts used by the language and everyday-life games.

export const CATEGORIES = {
  'Fruits': ['apple', 'banana', 'cherry', 'grape', 'lemon', 'lime', 'mango', 'melon', 'orange', 'peach', 'pear', 'plum', 'kiwi', 'apricot', 'fig', 'date', 'papaya', 'pineapple', 'strawberry', 'blueberry', 'raspberry', 'blackberry', 'grapefruit', 'nectarine', 'coconut', 'watermelon', 'cantaloupe', 'pomegranate', 'tangerine', 'cranberry', 'guava', 'quince', 'persimmon', 'avocado'],
  'Vegetables': ['carrot', 'potato', 'onion', 'pea', 'peas', 'bean', 'beans', 'corn', 'celery', 'lettuce', 'spinach', 'cabbage', 'broccoli', 'cauliflower', 'cucumber', 'pepper', 'tomato', 'radish', 'beet', 'turnip', 'parsnip', 'leek', 'garlic', 'kale', 'squash', 'pumpkin', 'zucchini', 'asparagus', 'artichoke', 'eggplant', 'okra', 'yam', 'mushroom', 'sprouts'],
  'Animals on a farm': ['cow', 'pig', 'horse', 'sheep', 'goat', 'chicken', 'hen', 'rooster', 'duck', 'goose', 'turkey', 'donkey', 'mule', 'llama', 'alpaca', 'rabbit', 'dog', 'cat', 'bull', 'ox', 'lamb', 'calf', 'pony', 'piglet', 'mouse', 'rat', 'barn owl', 'owl'],
  'Things in a kitchen': ['oven', 'stove', 'sink', 'fridge', 'kettle', 'toaster', 'pan', 'pot', 'spoon', 'fork', 'knife', 'plate', 'bowl', 'cup', 'mug', 'glass', 'ladle', 'whisk', 'spatula', 'grater', 'colander', 'blender', 'microwave', 'apron', 'towel', 'cupboard', 'teapot', 'skillet', 'tray', 'jar', 'napkin', 'oven mitt'],
  'Colors': ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown', 'black', 'white', 'gray', 'grey', 'violet', 'indigo', 'teal', 'turquoise', 'navy', 'maroon', 'beige', 'tan', 'gold', 'silver', 'crimson', 'scarlet', 'lavender', 'magenta', 'cyan', 'olive', 'peach', 'cream', 'ivory', 'coral', 'lilac', 'amber', 'emerald', 'ruby'],
  'Things with wheels': ['car', 'bus', 'bike', 'bicycle', 'truck', 'train', 'van', 'tractor', 'wagon', 'cart', 'scooter', 'skateboard', 'wheelchair', 'stroller', 'pram', 'taxi', 'motorcycle', 'tricycle', 'wheelbarrow', 'trolley', 'tram', 'jeep', 'limousine', 'ambulance', 'carriage', 'roller skate', 'unicycle', 'suitcase', 'airplane', 'plane'],
  'Musical instruments': ['piano', 'guitar', 'violin', 'cello', 'drum', 'drums', 'flute', 'trumpet', 'trombone', 'tuba', 'harp', 'clarinet', 'oboe', 'saxophone', 'banjo', 'ukulele', 'harmonica', 'accordion', 'organ', 'bass', 'viola', 'bagpipes', 'xylophone', 'tambourine', 'cymbal', 'triangle', 'mandolin', 'bugle', 'recorder', 'keyboard', 'bassoon', 'piccolo'],
  'Things you wear': ['hat', 'cap', 'scarf', 'gloves', 'mittens', 'coat', 'jacket', 'sweater', 'shirt', 'blouse', 'dress', 'skirt', 'pants', 'trousers', 'jeans', 'shorts', 'socks', 'shoes', 'boots', 'sandals', 'slippers', 'tie', 'belt', 'vest', 'apron', 'pajamas', 'robe', 'watch', 'ring', 'necklace', 'bracelet', 'earrings', 'glasses', 'suit', 'cardigan'],
  'Birds': ['robin', 'sparrow', 'crow', 'raven', 'eagle', 'hawk', 'owl', 'duck', 'goose', 'swan', 'pigeon', 'dove', 'parrot', 'canary', 'finch', 'wren', 'jay', 'blue jay', 'cardinal', 'heron', 'stork', 'pelican', 'gull', 'seagull', 'penguin', 'ostrich', 'emu', 'flamingo', 'peacock', 'turkey', 'chicken', 'woodpecker', 'hummingbird', 'starling', 'magpie', 'puffin', 'falcon', 'vulture', 'kingfisher', 'swallow', 'oriole', 'bluebird', 'quail'],
  'Sports': ['golf', 'tennis', 'soccer', 'football', 'baseball', 'basketball', 'hockey', 'cricket', 'rugby', 'bowling', 'boxing', 'skiing', 'swimming', 'running', 'cycling', 'rowing', 'sailing', 'volleyball', 'badminton', 'squash', 'curling', 'skating', 'archery', 'fencing', 'wrestling', 'diving', 'surfing', 'polo', 'lacrosse', 'softball', 'pickleball', 'croquet', 'gymnastics', 'darts', 'billiards', 'snooker'],
  'Trees': ['oak', 'maple', 'pine', 'birch', 'elm', 'ash', 'willow', 'cedar', 'spruce', 'fir', 'palm', 'beech', 'poplar', 'aspen', 'cherry', 'apple', 'walnut', 'chestnut', 'magnolia', 'redwood', 'sequoia', 'cypress', 'hickory', 'sycamore', 'dogwood', 'holly', 'juniper', 'larch', 'olive', 'pear', 'peach', 'hemlock', 'yew', 'linden', 'alder', 'eucalyptus', 'banyan', 'baobab'],
  'Things at the beach': ['sand', 'shell', 'shells', 'wave', 'waves', 'towel', 'umbrella', 'bucket', 'spade', 'shovel', 'sunscreen', 'sunglasses', 'swimsuit', 'crab', 'seagull', 'gull', 'boat', 'pier', 'lifeguard', 'surfboard', 'kite', 'ball', 'cooler', 'chair', 'starfish', 'seaweed', 'rock', 'rocks', 'dune', 'tide', 'lighthouse', 'sandcastle', 'hat', 'flip flops', 'sandals', 'ice cream'],
};

export const SYNONYMS = [
  ['big', 'large'], ['small', 'tiny'], ['happy', 'glad'], ['sad', 'gloomy'], ['quick', 'fast'], ['begin', 'start'], ['end', 'finish'],
  ['house', 'home'], ['shut', 'close'], ['angry', 'cross'], ['easy', 'simple'], ['hard', 'difficult'], ['smart', 'clever'], ['brave', 'bold'],
  ['quiet', 'silent'], ['rich', 'wealthy'], ['tired', 'weary'], ['gift', 'present'], ['road', 'street'], ['buy', 'purchase'],
  ['help', 'assist'], ['cold', 'chilly'], ['shout', 'yell'], ['jump', 'leap'], ['look', 'glance'], ['center', 'middle'], ['under', 'below'],
  ['correct', 'right'], ['odd', 'strange'], ['calm', 'peaceful'], ['huge', 'enormous'], ['wet', 'damp'], ['old', 'ancient'], ['neat', 'tidy'],
  ['loud', 'noisy'], ['funny', 'amusing'], ['kind', 'gentle'], ['mend', 'repair'], ['reply', 'answer'], ['rapid', 'swift'], ['vanish', 'disappear'],
  ['brief', 'short'], ['rare', 'scarce'], ['ill', 'unwell'], ['grin', 'smile'], ['choose', 'select'], ['hide', 'conceal'], ['wise', 'sage'],
  ['frail', 'weak'], ['cheerful', 'jolly'], ['precise', 'exact'], ['ample', 'plenty'], ['candid', 'frank'], ['dwell', 'reside'],
  ['ponder', 'consider'], ['vast', 'immense'], ['weary', 'exhausted'], ['wealthy', 'affluent'], ['eager', 'keen'], ['sturdy', 'robust'],
];

// Groups of words that rhyme (spelled to look different where possible).
export const RHYMES = [
  ['cat', 'hat', 'bat', 'flat', 'chat', 'mat'], ['day', 'play', 'grey', 'weigh', 'sleigh', 'stay'], ['blue', 'shoe', 'through', 'flew', 'glue', 'true'],
  ['night', 'kite', 'bright', 'white', 'height', 'bite'], ['bear', 'chair', 'where', 'pear', 'stare', 'fair'], ['rain', 'train', 'plane', 'lane', 'vein', 'crane'],
  ['cake', 'lake', 'steak', 'break', 'shake', 'ache'], ['moon', 'spoon', 'tune', 'June', 'balloon', 'dune'], ['light', 'fight', 'write', 'quite', 'sight', 'tight'],
  ['bed', 'red', 'said', 'head', 'bread', 'shed'], ['tree', 'sea', 'key', 'knee', 'agree', 'flea'], ['go', 'snow', 'though', 'toe', 'grow', 'sew'],
  ['ring', 'king', 'sing', 'thing', 'spring', 'wing'], ['clock', 'rock', 'sock', 'knock', 'flock', 'block'], ['fun', 'sun', 'done', 'won', 'run', 'ton'],
  ['boat', 'coat', 'note', 'wrote', 'vote', 'goat'], ['fair', 'care', 'hair', 'prayer', 'their', 'square'], ['food', 'mood', 'rude', 'stewed', 'glued', 'brood'],
  ['near', 'deer', 'here', 'clear', 'pier', 'steer'], ['house', 'mouse', 'blouse', 'grouse', 'spouse', 'douse'], ['stone', 'phone', 'loan', 'grown', 'bone', 'known'],
];

// Short, familiar sayings for Sentence Unscramble.
export const SAYINGS = [
  'The early bird catches the worm', 'Every cloud has a silver lining', 'A watched pot never boils', 'Actions speak louder than words',
  'Practice makes perfect', 'Better late than never', 'Rome was not built in a day', 'Where there is a will there is a way',
  'Do not count your chickens before they hatch', 'An apple a day keeps the doctor away', 'Two heads are better than one',
  'Laughter is the best medicine', 'Time flies when you are having fun', 'All good things must come to an end', 'Slow and steady wins the race',
  'Home is where the heart is', 'The best things in life are free', 'There is no place like home', 'A picture is worth a thousand words',
  'Do not judge a book by its cover', 'Great minds think alike', 'Honesty is the best policy', 'Look before you leap',
  'Many hands make light work', 'Necessity is the mother of invention', 'Still waters run deep', 'The pen is mightier than the sword',
  'When it rains it pours', 'You can catch more flies with honey', 'A friend in need is a friend indeed', 'Absence makes the heart grow fonder',
  'Fortune favors the bold', 'Knowledge is power', 'Patience is a virtue', 'The grass is always greener on the other side',
  'We will cross that bridge when we come to it', 'Every dog has its day', 'Out of sight out of mind', 'Birds of a feather flock together',
];

export const RECIPES = [
  { name: 'A cup of tea', steps: ['Fill the kettle with water', 'Boil the water', 'Put a tea bag in the cup', 'Pour the hot water into the cup', 'Let it steep for three minutes', 'Take out the tea bag', 'Add milk or lemon if you like'] },
  { name: 'Scrambled eggs', steps: ['Crack the eggs into a bowl', 'Add a pinch of salt and whisk', 'Melt butter in a pan over low heat', 'Pour the eggs into the pan', 'Stir gently until just set', 'Take the pan off the heat', 'Serve on warm toast'] },
  { name: 'Grilled cheese sandwich', steps: ['Butter one side of two slices of bread', 'Heat a pan over medium heat', 'Place one slice butter side down in the pan', 'Lay cheese on top', 'Cover with the second slice, butter side up', 'Cook until golden, then flip', 'Cook the other side and serve'] },
  { name: 'Mailing a letter', steps: ['Write the letter', 'Fold it and put it in an envelope', 'Seal the envelope', 'Write the address on the front', 'Add your return address', 'Stick on a stamp', 'Drop it in the mailbox'] },
  { name: 'Planting a seedling', steps: ['Choose a sunny spot', 'Dig a hole twice as wide as the pot', 'Ease the seedling out of its pot', 'Set it in the hole', 'Fill in around it with soil', 'Press the soil down gently', 'Water it well'] },
  { name: 'Pancakes', steps: ['Mix flour, sugar and baking powder', 'Whisk in milk and an egg', 'Heat a greased pan', 'Pour in a small ladle of batter', 'Wait for bubbles on top', 'Flip the pancake', 'Cook until golden and serve'] },
  { name: 'Washing up by hand', steps: ['Scrape leftover food into the bin', 'Fill the sink with hot soapy water', 'Wash the glasses first', 'Then wash the plates and cutlery', 'Wash the pots and pans last', 'Rinse everything in clean water', 'Leave it to dry on the rack'] },
  { name: 'Making a bed', steps: ['Strip off the old sheets', 'Put on the fitted sheet', 'Lay the flat sheet on top', 'Spread the blanket or duvet', 'Fold the top of the sheet over it', 'Put fresh cases on the pillows', 'Place the pillows at the head'] },
  { name: 'Baking a potato', steps: ['Heat the oven', 'Scrub the potato clean', 'Prick it a few times with a fork', 'Rub it with oil and salt', 'Bake for about an hour', 'Check it is soft in the middle', 'Split it open and add butter'] },
  { name: 'Sending a text message', steps: ['Unlock the phone', 'Open the messages app', 'Choose the person to write to', 'Tap the message box', 'Type your message', 'Read it over', 'Tap send'] },
];

export const FIRST_NAMES = ['Margaret', 'Harold', 'Ruth', 'Walter', 'Dorothy', 'Frank', 'Helen', 'George', 'Irene', 'Arthur', 'Evelyn', 'Louis', 'Gloria',
  'Raymond', 'Joan', 'Howard', 'Betty', 'Stanley', 'Marie', 'Eugene', 'Alice', 'Ernest', 'Rosa', 'Samuel', 'Nora', 'Victor', 'Clara', 'Leon',
  'Priya', 'Kenji', 'Amara', 'Diego', 'Fatima', 'Tomas', 'Mei', 'Kwame'];
export const JOBS = ['a baker', 'a nurse', 'a pilot', 'a teacher', 'a carpenter', 'a librarian', 'a farmer', 'a chef', 'a painter', 'a doctor',
  'a mail carrier', 'a gardener', 'a tailor', 'a musician', 'a firefighter', 'a pharmacist'];
export const TOWNS = ['Maple Falls', 'Brookside', 'Cedar Point', 'Willow Creek', 'Harbor View', 'Pine Ridge', 'Oak Hollow', 'Lakeside', 'Fairmont', 'Riverton'];
export const ITEMS_STORY = ['an umbrella', 'a birthday cake', 'a library book', 'a pair of gloves', 'a jar of jam', 'a bunch of tulips', 'a new kettle',
  'a box of chocolates', 'a map', 'a camera', 'a kite', 'a picnic basket'];
export const PLACES_STORY = ['the bakery', 'the post office', 'the park', 'the train station', 'the market', 'the library', 'the beach', 'the museum', 'the garden center', 'the cafe'];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const TIMES = ['9 o\'clock', '10 o\'clock', '11 o\'clock', 'noon', '2 o\'clock', '3 o\'clock', '4 o\'clock', '6 o\'clock'];
