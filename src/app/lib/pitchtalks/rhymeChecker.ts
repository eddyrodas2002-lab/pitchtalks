// Improved rhyme checker - checks if words actually rhyme
// Uses phonetic endings and common rhyme patterns

export function findRhymes(word1: string, word2: string): boolean {
  const w1 = word1.toLowerCase().trim();
  const w2 = word2.toLowerCase().trim();
  
  // Must be valid words (only letters)
  if (!/^[a-z]+$/.test(w1) || !/^[a-z]+$/.test(w2)) {
    return false;
  }
  
  // Same word doesn't count
  if (w1 === w2) {
    return false;
  }
  
  // Must be at least 2 characters
  if (w1.length < 2 || w2.length < 2) {
    return false;
  }
  
  // Comprehensive rhyme patterns database
  const rhymeGroups: { [key: string]: string[] } = {
    // -at family
    'at': ['bat', 'cat', 'hat', 'mat', 'rat', 'sat', 'fat', 'pat', 'vat', 'flat', 'chat', 'that', 'brat', 'gnat'],
    // -og family
    'og': ['dog', 'fog', 'hog', 'jog', 'log', 'bog', 'cog', 'frog', 'smog', 'clog'],
    // -ee family
    'ee': ['bee', 'see', 'tree', 'free', 'knee', 'flee', 'glee', 'wee', 'three', 'agree', 'degree'],
    // -oon family
    'oon': ['moon', 'soon', 'noon', 'tune', 'spoon', 'loon', 'boon', 'croon', 'prune'],
    // -ar family
    'ar': ['star', 'car', 'bar', 'far', 'jar', 'tar', 'mar', 'scar', 'spar', 'char'],
    // -ird family
    'ird': ['bird', 'word', 'heard', 'third', 'herd', 'curd', 'nerd'],
    // -ish family
    'ish': ['fish', 'wish', 'dish', 'swish', 'squish', 'gish', 'pish'],
    // -ook family
    'ook': ['book', 'look', 'cook', 'took', 'hook', 'brook', 'crook', 'shook', 'nook'],
    // -ain family
    'ain': ['rain', 'pain', 'gain', 'main', 'vain', 'chain', 'plain', 'stain', 'brain', 'train', 'grain'],
    // -ow family (snow, show, grow, etc.)
    'ow': ['snow', 'show', 'grow', 'flow', 'blow', 'know', 'low', 'row', 'bow', 'tow', 'glow', 'slow'],
    // -ire family
    'ire': ['fire', 'hire', 'wire', 'tire', 'sire', 'mire', 'dire', 'lyre'],
    // -ater family
    'ater': ['water', 'daughter', 'slaughter', 'taught her'],
    // -arth family
    'arth': ['earth', 'worth', 'birth', 'mirth'],
    // -ind family
    'ind': ['wind', 'find', 'mind', 'kind', 'bind', 'grind', 'blind', 'behind'],
    // -ight family
    'ight': ['light', 'night', 'sight', 'fight', 'right', 'tight', 'bright', 'flight', 'knight', 'might'],
    // -ark family
    'ark': ['dark', 'mark', 'park', 'bark', 'lark', 'spark', 'shark', 'stark'],
    // -ove family
    'ove': ['love', 'dove', 'glove', 'above', 'shove', 'grove'],
    // -ope family
    'ope': ['hope', 'rope', 'cope', 'dope', 'scope', 'slope', 'grope'],
    // -eam family
    'eam': ['dream', 'cream', 'stream', 'scream', 'beam', 'team', 'seam', 'steam'],
    // -ong family
    'ong': ['song', 'long', 'strong', 'wrong', 'thong', 'prong', 'gong', 'tong'],
    // -eart family
    'eart': ['heart', 'art', 'part', 'start', 'chart', 'smart', 'cart', 'dart'],
    // -oul family
    'oul': ['soul', 'goal', 'coal', 'bowl', 'toll', 'roll', 'poll', 'stroll'],
    // -ime family
    'ime': ['time', 'lime', 'crime', 'prime', 'chime', 'climb', 'grime', 'slime'],
    // -ace family
    'ace': ['space', 'place', 'face', 'race', 'grace', 'pace', 'lace', 'trace', 'brace'],
    // -ay family
    'ay': ['day', 'say', 'way', 'may', 'play', 'stay', 'gray', 'ray', 'bay', 'pay'],
    // -all family
    'all': ['ball', 'call', 'fall', 'hall', 'mall', 'tall', 'wall', 'small'],
    // -ell family
    'ell': ['bell', 'cell', 'fell', 'hell', 'sell', 'tell', 'well', 'yell'],
    // -ill family
    'ill': ['bill', 'fill', 'hill', 'kill', 'mill', 'pill', 'will', 'still'],
    // -ock family
    'ock': ['block', 'clock', 'dock', 'lock', 'rock', 'sock', 'stock', 'flock'],
    // -ump family
    'ump': ['bump', 'dump', 'jump', 'lump', 'pump', 'rump', 'stump'],
    // -ink family
    'ink': ['blink', 'drink', 'link', 'pink', 'sink', 'think', 'wink'],
    // -ank family
    'ank': ['bank', 'blank', 'rank', 'sank', 'tank', 'thank'],
    // -est family
    'est': ['best', 'nest', 'pest', 'rest', 'test', 'vest', 'west', 'chest'],
    // -ake family
    'ake': ['bake', 'cake', 'fake', 'lake', 'make', 'rake', 'sake', 'take', 'wake'],
    // -ine family
    'ine': ['dine', 'fine', 'line', 'mine', 'nine', 'pine', 'vine', 'wine'],
    // -ole family
    'ole': ['hole', 'mole', 'pole', 'role', 'sole', 'whole', 'stole'],
    // -one family
    'one': ['bone', 'cone', 'done', 'gone', 'lone', 'tone', 'zone', 'phone'],
    // -ute family
    'ute': ['cute', 'mute', 'lute', 'flute', 'brute'],
    // -ice family
    'ice': ['dice', 'ice', 'lice', 'nice', 'price', 'rice', 'slice', 'spice', 'twice'],
    // -ide family
    'ide': ['hide', 'ride', 'side', 'tide', 'wide', 'bride', 'glide', 'pride'],
    // -ile family
    'ile': ['file', 'mile', 'pile', 'tile', 'while', 'smile', 'style'],
    // -ite family
    'ite': ['bite', 'kite', 'mite', 'site', 'white', 'write', 'quite'],
    // -ade family
    'ade': ['fade', 'jade', 'made', 'shade', 'trade', 'wade', 'blade'],
    // -ale family
    'ale': ['bale', 'gale', 'male', 'pale', 'sale', 'tale', 'scale', 'whale'],
    // -ame family
    'ame': ['came', 'fame', 'game', 'lame', 'name', 'same', 'tame', 'flame', 'frame'],
    // -ane family
    'ane': ['cane', 'lane', 'mane', 'pane', 'vane', 'plane', 'stane'],
    // -ape family
    'ape': ['cape', 'gape', 'nape', 'tape', 'grape', 'shape', 'scrape'],
    // -ate family
    'ate': ['bate', 'date', 'fate', 'gate', 'hate', 'late', 'mate', 'rate', 'state', 'plate'],
    // -ave family
    'ave': ['cave', 'gave', 'have', 'pave', 'rave', 'save', 'wave', 'brave', 'grave'],
    // -aze family
    'aze': ['daze', 'gaze', 'haze', 'laze', 'maze', 'blaze', 'graze'],
    // -ead family
    'ead': ['bead', 'dead', 'head', 'lead', 'read', 'bread', 'spread', 'thread'],
    // -eak family
    'eak': ['beak', 'leak', 'peak', 'weak', 'speak', 'streak'],
    // -eal family
    'eal': ['deal', 'heal', 'meal', 'peal', 'real', 'seal', 'steal', 'zeal'],
    // -eam family (already have)
    // -ean family
    'ean': ['bean', 'lean', 'mean', 'clean', 'ocean'],
    // -ear family
    'ear': ['dear', 'fear', 'gear', 'hear', 'near', 'rear', 'tear', 'year', 'clear', 'spear'],
    // -eat family
    'eat': ['beat', 'feat', 'heat', 'meat', 'neat', 'seat', 'treat', 'wheat', 'cheat', 'sweat'],
    // -eed family
    'eed': ['deed', 'feed', 'heed', 'need', 'reed', 'seed', 'weed', 'bleed', 'speed'],
    // -eek family
    'eek': ['geek', 'leek', 'meek', 'peek', 'reek', 'seek', 'week', 'cheek', 'sleek'],
    // -eel family
    'eel': ['feel', 'heel', 'kneel', 'peel', 'reel', 'steel', 'wheel'],
    // -eep family
    'eep': ['beep', 'deep', 'jeep', 'keep', 'peep', 'seep', 'sleep', 'sweep', 'weep'],
    // -eer family
    'eer': ['beer', 'deer', 'jeer', 'peer', 'seer', 'sheer', 'steer', 'queer'],
    // -eet family
    'eet': ['beet', 'feet', 'meet', 'sheet', 'sweet', 'tweet', 'fleet', 'greet'],
    // -eve family
    'eve': ['eve', 'grieve', 'leave', 'sleeve', 'weave', 'achieve', 'believe'],
    // -ew family
    'ew': ['dew', 'few', 'hew', 'new', 'pew', 'sew', 'stew', 'view', 'blew', 'flew', 'grew'],
    // -ice family (already have)
    // -ick family
    'ick': ['brick', 'click', 'flick', 'kick', 'lick', 'pick', 'quick', 'sick', 'stick', 'thick', 'trick'],
    // -ide family (already have)
    // -ife family
    'ife': ['fife', 'knife', 'life', 'wife', 'strife'],
    // -ike family
    'ike': ['bike', 'dike', 'hike', 'like', 'pike', 'strike'],
    // -ile family (already have)
    // -ill family (already have)
    // -ime family (already have)
    // -ine family (already have)
    // -ing family
    'ing': ['bing', 'ding', 'king', 'ring', 'sing', 'wing', 'bring', 'cling', 'fling', 'spring', 'sting', 'string', 'swing', 'thing'],
    // -ink family (already have)
    // -ip family
    'ip': ['dip', 'hip', 'lip', 'rip', 'sip', 'tip', 'trip', 'whip', 'chip', 'clip', 'drip', 'flip', 'grip', 'ship', 'skip', 'slip', 'snip', 'strip'],
    // -ire family (already have)
    // -ise family
    'ise': ['rise', 'wise', 'size', 'prize', 'surprise'],
    // -ish family (already have)
    // -isk family
    'isk': ['brisk', 'disk', 'risk', 'whisk'],
    // -ist family
    'ist': ['fist', 'gist', 'list', 'mist', 'twist', 'wrist', 'exist', 'resist'],
    // -ite family (already have)
    // -ive family
    'ive': ['dive', 'five', 'give', 'hive', 'live', 'drive', 'strive', 'thrive'],
    // -oad family
    'oad': ['load', 'road', 'toad', 'abroad', 'goad'],
    // -oak family
    'oak': ['oak', 'cloak', 'soak', 'croak'],
    // -oal family
    'oal': ['coal', 'foal', 'goal', 'shoal'],
    // -oam family
    'oam': ['foam', 'loam', 'roam'],
    // -oan family
    'oan': ['loan', 'moan', 'groan'],
    // -oar family
    'oar': ['boar', 'oar', 'roar', 'soar'],
    // -oat family
    'oat': ['boat', 'coat', 'goat', 'moat', 'float', 'gloat'],
    // -obe family
    'obe': ['globe', 'lobe', 'robe'],
    // -ock family (already have)
    // -ode family
    'ode': ['code', 'lode', 'mode', 'node', 'rode', 'explode'],
    // -oe family
    'oe': ['doe', 'foe', 'hoe', 'toe', 'woe'],
    // -off family
    'off': ['coff', 'doff', 'off', 'scoff'],
    // -oft family
    'oft': ['loft', 'soft', 'aloft'],
    // -og family (already have)
    // -oil family
    'oil': ['boil', 'coil', 'foil', 'soil', 'toil', 'spoil'],
    // -oin family
    'oin': ['coin', 'join', 'loin', 'groin'],
    // -oke family
    'oke': ['broke', 'choke', 'joke', 'poke', 'smoke', 'spoke', 'stoke', 'woke', 'yoke'],
    // -old family
    'old': ['bold', 'cold', 'fold', 'gold', 'hold', 'mold', 'sold', 'told', 'scold'],
    // -ole family (already have)
    // -oll family
    'oll': ['doll', 'poll', 'roll', 'toll', 'stroll', 'troll'],
    // -olt family
    'olt': ['bolt', 'colt', 'dolt', 'jolt', 'volt'],
    // -ome family
    'ome': ['dome', 'home', 'rome', 'some', 'chrome', 'gnome'],
    // -one family (already have)
    // -ong family (already have)
    // -onk family
    'onk': ['bonk', 'conk', 'honk', 'wonk'],
    // -ool family
    'ool': ['cool', 'fool', 'pool', 'tool', 'stool', 'school'],
    // -oom family
    'oom': ['boom', 'doom', 'loom', 'room', 'zoom', 'bloom', 'groom'],
    // -oon family (already have)
    // -oop family
    'oop': ['coop', 'hoop', 'loop', 'poop', 'scoop', 'snoop', 'troop'],
    // -oot family
    'oot': ['boot', 'foot', 'hoot', 'loot', 'root', 'shoot', 'toot', 'soot'],
    // -ope family (already have)
    // -ore family
    'ore': ['bore', 'core', 'gore', 'more', 'pore', 'sore', 'tore', 'wore', 'score', 'shore', 'snore', 'store'],
    // -ork family
    'ork': ['cork', 'fork', 'pork', 'work', 'stork'],
    // -orm family
    'orm': ['dorm', 'form', 'norm', 'storm', 'warm'],
    // -orn family
    'orn': ['born', 'corn', 'horn', 'morn', 'torn', 'worn', 'scorn', 'thorn'],
    // -ort family
    'ort': ['fort', 'port', 'sort', 'sport', 'short'],
    // -ose family
    'ose': ['close', 'dose', 'hose', 'nose', 'pose', 'rose', 'those', 'chose', 'prose'],
    // -oss family
    'oss': ['boss', 'loss', 'moss', 'toss', 'cross', 'floss', 'gloss'],
    // -ost family
    'ost': ['cost', 'lost', 'most', 'post', 'frost', 'ghost'],
    // -ot family
    'ot': ['cot', 'dot', 'got', 'hot', 'jot', 'lot', 'not', 'pot', 'rot', 'tot', 'blot', 'clot', 'plot', 'shot', 'slot', 'spot'],
    // -ote family
    'ote': ['dote', 'note', 'quote', 'rote', 'vote', 'wrote', 'remote'],
    // -oth family
    'oth': ['both', 'cloth', 'moth', 'sloth'],
    // -oud family
    'oud': ['cloud', 'loud', 'proud', 'shroud'],
    // -ough family
    'ough': ['bough', 'cough', 'dough', 'rough', 'tough', 'though', 'through'],
    // -ould family
    'ould': ['could', 'should', 'would'],
    // -oult family
    'oult': ['fault', 'vault'],
    // -ound family
    'ound': ['bound', 'found', 'ground', 'hound', 'mound', 'pound', 'round', 'sound', 'wound'],
    // -oup family
    'oup': ['coup', 'group', 'soup', 'scoop'],
    // -our family
    'our': ['hour', 'pour', 'sour', 'tour', 'flour', 'scour'],
    // -out family
    'out': ['bout', 'dout', 'gout', 'lout', 'pout', 'rout', 'scout', 'shout', 'snout', 'spout', 'stout', 'trout'],
    // -ove family (already have)
    // -ow family (already have)
    // -own family
    'own': ['down', 'gown', 'town', 'brown', 'crown', 'drown', 'frown'],
    // -ox family
    'ox': ['box', 'fox', 'lox', 'pox', 'cox'],
    // -oy family
    'oy': ['boy', 'coy', 'joy', 'soy', 'toy', 'ploy', 'destroy'],
    // -oze family
    'oze': ['doze', 'ooze', 'snooze'],
    // -ub family
    'ub': ['cub', 'dub', 'hub', 'pub', 'rub', 'sub', 'tub', 'club', 'grub', 'scrub', 'shrub', 'snub', 'stub'],
    // -uck family
    'uck': ['buck', 'duck', 'luck', 'muck', 'puck', 'suck', 'tuck', 'chuck', 'pluck', 'stuck', 'truck'],
    // -ud family
    'ud': ['bud', 'cud', 'dud', 'mud', 'stud'],
    // -ue family
    'ue': ['blue', 'clue', 'due', 'glue', 'hue', 'true', 'value'],
    // -uff family
    'uff': ['buff', 'cuff', 'huff', 'muff', 'puff', 'ruff', 'stuff', 'tuff'],
    // -ug family
    'ug': ['bug', 'dug', 'hug', 'jug', 'lug', 'mug', 'rug', 'tug', 'drug', 'plug', 'slug', 'smug', 'snug'],
    // -uke family
    'uke': ['duke', 'nuke', 'puke'],
    // -ull family
    'ull': ['bull', 'dull', 'full', 'gull', 'hull', 'lull', 'mull', 'null', 'pull'],
    // -um family
    'um': ['bum', 'gum', 'hum', 'mum', 'rum', 'sum', 'chum', 'drum', 'plum', 'slum', 'swum'],
    // -ump family (already have)
    // -un family
    'un': ['bun', 'fun', 'gun', 'nun', 'pun', 'run', 'sun', 'tun', 'spun', 'stun'],
    // -unch family
    'unch': ['bunch', 'hunch', 'lunch', 'munch', 'punch'],
    // -ung family
    'ung': ['bung', 'hung', 'lung', 'rung', 'sung', 'strung', 'swung', 'wrung'],
    // -unk family
    'unk': ['bunk', 'dunk', 'funk', 'hunk', 'junk', 'punk', 'sunk', 'trunk'],
    // -unt family
    'unt': ['bunt', 'hunt', 'punt', 'runt', 'aunt', 'grunt', 'stunt'],
    // -up family
    'up': ['cup', 'pup', 'sup', 'yup', 'dupe', 'group'],
    // -ur family
    'ur': ['bur', 'cur', 'fur', 'her', 'pur', 'spur', 'blur'],
    // -urb family
    'urb': ['curb', 'verb'],
    // -urd family
    'urd': ['curd', 'word', 'heard', 'third', 'herd'],
    // -ure family
    'ure': ['cure', 'lure', 'pure', 'sure', 'endure'],
    // -urn family
    'urn': ['burn', 'turn', 'churn', 'spurn'],
    // -urt family
    'urt': ['hurt', 'curt', 'blurt', 'spurt'],
    // -ush family
    'ush': ['bush', 'gush', 'hush', 'lush', 'mush', 'push', 'rush', 'crush', 'flush', 'blush'],
    // -usk family
    'usk': ['dusk', 'husk', 'musk', 'rusk', 'tusk'],
    // -uss family
    'uss': ['buss', 'cuss', 'fuss', 'muss', 'puss'],
    // -ust family
    'ust': ['bust', 'dust', 'gust', 'just', 'lust', 'must', 'rust', 'trust', 'crust', 'thrust'],
    // -ut family
    'ut': ['but', 'cut', 'gut', 'hut', 'jut', 'nut', 'put', 'rut', 'tut', 'shut', 'strut'],
    // -ute family (already have)
    // -y family (ending in y)
    'y': ['by', 'cry', 'dry', 'fly', 'fry', 'my', 'ply', 'shy', 'sky', 'spy', 'try', 'why', 'ally', 'apply', 'deny', 'rely', 'supply'],
  };
  
  // Check if both words are in the same rhyme group
  for (const [pattern, words] of Object.entries(rhymeGroups)) {
    if (words.includes(w1) && words.includes(w2)) {
      return true;
    }
  }
  
  // Advanced: Check phonetic endings (last 2-4 characters)
  // This catches words that end the same way but aren't in our database
  const getPhoneticEnding = (word: string): string => {
    // Try last 4, 3, then 2 characters
    for (let len = 4; len >= 2; len--) {
      if (word.length >= len) {
        return word.slice(-len);
      }
    }
    return word;
  };
  
  const ending1 = getPhoneticEnding(w1);
  const ending2 = getPhoneticEnding(w2);
  
  // If endings match (last 2+ characters), likely a rhyme
  if (ending1.length >= 2 && ending2.length >= 2 && ending1 === ending2) {
    // Additional check: words should be different lengths or have different starts
    if (w1 !== w2 && (w1.length !== w2.length || w1[0] !== w2[0])) {
      return true;
    }
  }
  
  // Check for vowel-consonant patterns (e.g., -at, -it, -ot)
  const vowelConsonantPattern = /[aeiou][bcdfghjklmnpqrstvwxyz]$/;
  if (vowelConsonantPattern.test(w1) && vowelConsonantPattern.test(w2)) {
    const pattern1 = w1.slice(-2);
    const pattern2 = w2.slice(-2);
    if (pattern1 === pattern2 && w1 !== w2) {
      return true;
    }
  }
  
  return false;
}

