"""
Group Anagrams
Problem: group strings that are anagrams of each other.
Approach: use sorted characters as hash-map key; anagrams share the same key.
Time: O(n * k log k) where k = max word length. Space: O(n * k).
Alternative key: 26-count tuple gives O(n*k) for lowercase letters.
"""
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        key = tuple(sorted(w))  # canonical form
        groups[key].append(w)
    return list(groups.values())

if __name__ == "__main__":
    print(group_anagrams(["eat","tea","tan","ate","nat","bat"]))
    # [['eat','tea','ate'], ['tan','nat'], ['bat']]
