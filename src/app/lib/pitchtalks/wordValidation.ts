// Common names database (you can expand this)
const COMMON_NAMES = [
  'john', 'jane', 'mary', 'bob', 'alice', 'david', 'sarah', 'michael', 'emily', 'james',
  'lisa', 'robert', 'jennifer', 'william', 'elizabeth', 'richard', 'susan', 'joseph', 'jessica', 'thomas',
  'karen', 'charles', 'nancy', 'daniel', 'betty', 'matthew', 'helen', 'anthony', 'sandra', 'mark',
  'donna', 'donald', 'carol', 'steven', 'ruth', 'paul', 'sharon', 'andrew', 'michelle', 'joshua',
  'kimberly', 'kenneth', 'deborah', 'kevin', 'laura', 'brian', 'nancy', 'george', 'emma', 'edward',
  'ashley', 'ronald', 'cynthia', 'timothy', 'kathleen', 'jason', 'amy', 'jeffrey', 'angela', 'ryan',
  'brenda', 'gary', 'emma', 'jacob', 'stephanie', 'nicholas', 'rebecca', 'eric', 'shirley', 'jonathan',
  'catherine', 'stephen', 'debra', 'andrew', 'rachel', 'joshua', 'carolyn', 'justin', 'janet', 'brandon',
  'maria', 'benjamin', 'catherine', 'samuel', 'frances', 'gregory', 'christine', 'raymond', 'samantha', 'alexander',
  'debra', 'patrick', 'rachel', 'jack', 'carolyn', 'dennis', 'janet', 'jerry', 'maria', 'tyler',
  'heather', 'aaron', 'kimberly', 'jose', 'deborah', 'adam', 'amanda', 'henry', 'stephanie', 'douglas',
  'rebecca', 'nathan', 'sharon', 'zachary', 'laura', 'kyle', 'donna', 'noah', 'cynthia', 'eugene',
  'kathleen', 'wayne', 'ruth', 'alan', 'shirley', 'juan', 'frances', 'roy', 'christine', 'ralph',
  'samantha', 'lawrence', 'carol', 'nicholas', 'janet', 'louis', 'catherine', 'philip', 'debra', 'bobby',
  'maria', 'johnny', 'rachel', 'terry', 'carolyn', 'harold', 'janet', 'arthur', 'maria', 'roger',
  'heather', 'carl', 'kimberly', 'arthur', 'deborah', 'jack', 'amanda', 'albert', 'stephanie', 'lawrence',
  'rebecca', 'joe', 'sharon', 'sean', 'laura', 'willie', 'donna', 'jesse', 'cynthia', 'ralph',
  'kathleen', 'billy', 'ruth', 'jordan', 'shirley', 'bryan', 'frances', 'bruce', 'christine', 'noah',
  'samantha', 'wayne', 'catherine', 'ryan', 'debra', 'eugene', 'maria', 'jordan', 'rachel', 'louis',
  'heather', 'philip', 'carolyn', 'bobby', 'janet', 'terry', 'maria', 'harold', 'heather', 'roger',
  'rebecca', 'carl', 'kimberly', 'arthur', 'deborah', 'jack', 'amanda', 'albert', 'stephanie', 'lawrence'
];

export function validateWord(word: string, requiredLetter: string): boolean {
  if (!word || word.length === 0) {
    return false;
  }
  
  const cleanWord = word.trim().toLowerCase();
  const cleanLetter = requiredLetter.toLowerCase();
  
  // Must be at least 2 characters long
  if (cleanWord.length < 2) {
    return false;
  }
  
  // Must contain only letters (no numbers, symbols, spaces)
  if (!/^[a-z]+$/.test(cleanWord)) {
    return false;
  }
  
  // Must start with the required letter
  if (!cleanWord.startsWith(cleanLetter)) {
    return false;
  }
  
  return true;
}

export function hasBeenUsed(word: string, usedWords: string[]): boolean {
  return usedWords.some(used => used.toLowerCase() === word.toLowerCase());
}

export function isName(word: string): boolean {
  // Check against common names database
  const lowerWord = word.toLowerCase();
  
  // Also check if it's capitalized (common name pattern)
  if (word.length > 0 && word[0] === word[0].toUpperCase() && word.slice(1) === word.slice(1).toLowerCase()) {
    return COMMON_NAMES.includes(lowerWord);
  }
  
  return COMMON_NAMES.includes(lowerWord);
}

