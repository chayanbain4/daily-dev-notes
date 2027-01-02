/**
 * Longest Substring Without Repeating Characters
 *
 * Problem: Given a string s, return the length of the longest
 * substring with no repeated characters.
 * Example: "abcabcbb" -> 3 ("abc"), "bbbbb" -> 1 ("b"), "pwwkew" -> 3 ("wke")
 *
 * Approach (sliding window + last-seen map):
 * - Keep a window [left, right] that always has unique characters.
 * - lastSeen maps char -> its most recent index.
 * - When s[right] was seen inside the current window, jump `left`
 *   just past that previous occurrence instead of shrinking one by one.
 * - Track the best window size as we expand `right`.
 *
 * Complexity: O(n) time (each index visited once), O(min(n, alphabet)) space.
 * Interview note: the guard `lastSeen.get(ch) >= left` matters — a previous
 * occurrence outside the window should not move `left` backwards.
 */
function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      left = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

// Quick checks
console.assert(lengthOfLongestSubstring("abcabcbb") === 3);
console.assert(lengthOfLongestSubstring("bbbbb") === 1);
console.assert(lengthOfLongestSubstring("pwwkew") === 3);
console.assert(lengthOfLongestSubstring("") === 0);
console.assert(lengthOfLongestSubstring("abba") === 2);

module.exports = { lengthOfLongestSubstring };
