# Valid Parentheses (Stack)

Check whether brackets `()`, `[]`, `{}` are balanced and correctly nested.

## Approach
Push opening brackets on a stack. For a closing bracket, the top of the
stack must be its matching opener; otherwise the string is invalid.
At the end the stack must be empty.

```js
function isValid(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
    } else if (stack.pop() !== pairs[ch]) {
      return false;
    }
  }
  return stack.length === 0;
}

console.log(isValid("()[]{}")); // true
console.log(isValid("(]"));     // false
console.log(isValid("([)]"));   // false - wrong nesting order
console.log(isValid("{[]}"));   // true
```

## Complexity
- Time: O(n) - one pass over the string
- Space: O(n) - worst case all opening brackets

## Interview note
A counter works for a single bracket type, but with multiple types the
stack is needed to remember *which* opener came last.
