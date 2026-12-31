# Merge Intervals (Python)

## Problem
Given a list of intervals `[start, end]`, merge all overlapping intervals
and return the non-overlapping intervals that cover the same ranges.

Example: `[[1,3],[2,6],[8,10],[15,18]]` -> `[[1,6],[8,10],[15,18]]`

## Approach
1. Sort intervals by start time. After sorting, any interval that can
   overlap the previous one must be its immediate neighbour.
2. Keep a `merged` list. For each interval:
   - If its start is <= the last merged end, it overlaps (touching counts,
     e.g. `[1,4]` and `[4,5]` merge to `[1,5]`), so extend the last end
     to `max(last_end, end)` — the max matters when one interval fully
     contains another, e.g. `[1,10]` then `[2,3]`.
   - Otherwise it starts a new, separate interval.

## Complexity
- Time: O(n log n), dominated by the sort; the merge scan is O(n).
- Space: O(n) for the output list (O(1) extra besides output/sort).

## Code
```python
def merge_intervals(intervals):
    if not intervals:
        return []

    intervals = sorted(intervals, key=lambda x: x[0])
    merged = [list(intervals[0])]

    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])

    return merged


if __name__ == "__main__":
    assert merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]]
    assert merge_intervals([[1, 4], [4, 5]]) == [[1, 5]]
    assert merge_intervals([[1, 10], [2, 3]]) == [[1, 10]]  # contained interval
    assert merge_intervals([]) == []
    print("all tests passed")
```

## Interview note
The same sort-then-scan pattern solves Insert Interval, Meeting Rooms
(check overlap after sorting), and calendar/free-slot problems. Always
clarify whether touching intervals count as overlapping.
