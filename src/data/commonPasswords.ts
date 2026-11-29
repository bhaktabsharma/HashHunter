/**
 * A small, illustrative sample of commonly breached/reused passwords.
 * This is NOT a comprehensive breach-corpus check (real tools cross-
 * reference lists with hundreds of millions of entries, e.g. Have I Been
 * Pwned's Pwned Passwords) — it exists only to flag the most obvious,
 * textbook-weak choices. The UI must say so explicitly rather than
 * imply this check is authoritative.
 */
export const COMMON_PASSWORDS: ReadonlySet<string> = new Set([
  "123456", "password", "123456789", "12345678", "12345", "1234567", "qwerty", "abc123",
  "password1", "111111", "123123", "admin", "letmein", "welcome", "monkey", "login",
  "princess", "qwertyuiop", "solo", "passw0rd", "starwars", "dragon", "master", "hello",
  "freedom", "whatever", "qazwsx", "trustno1", "iloveyou", "sunshine", "football", "baseball",
  "superman", "batman", "michael", "jennifer", "jordan", "hunter", "shadow", "buster",
  "soccer", "harley", "ranger", "daniel", "maggie", "tigger", "charlie", "jessica",
  "computer", "joshua", "pepper", "robert", "thomas", "banshee", "ginger", "ashley",
  "bailey", "biteme", "george", "matthew", "andrew", "lovely", "jasmine", "gateway",
  "phoenix", "hockey", "purple", "scooter", "andrea", "diamond", "cowboy", "mercedes",
  "1q2w3e4r", "654321", "000000", "11111111", "1qaz2wsx", "iloveu", "samsung", "flower",
  "hottie", "loveme", "zaq1zaq1", "password123", "welcome1", "changeme", "letmein1",
]);
