import { analyzeSchema } from './schemas.js'
import { normalization } from './normalize.js'
import { detectSignals } from './signals.js'

const cases = [
  { name: 'valid', body: { code: 'print(1)', language: 'python' } },
  { name: 'empty code', body: { code: '', language: 'python' } },
  { name: 'spaces only', body: { code: '     ', language: 'python' } },
  { name: 'bad language', body: { code: 'x = 1', language: 'cobol' } },
  { name: 'missing language', body: { code: 'x = 1' } },
  { name: 'too long', body: { code: 'a'.repeat(10001), language: 'python' } },
]

for (const { name, body } of cases) {
  const result = analyzeSchema.safeParse(body)
  console.log(name, '->', result.success ? 'OK' : result.error.issues.map(i=>i.message))
}



console.log(normalization('a\r\nb\r\n  c'))   // ['a', 'b', '  c']
console.log(normalization('single line'))     // ['single line']
console.log(normalization('a\n\nb'))          // ['a', '', 'b']  (blank line kept)

//node --input-type=module -e '

//total lines= 14, comment lines=2
const sample = `// Step 1: Initialize map
function twoSum(nums, target) {
  if (!Array.isArray(nums)) throw new TypeError("Invalid");
  const map = new Map();
  // Step 2: Iterate through nums
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (map.has(diff)) {
      return [map.get(diff), i];
    }
    map.set(nums[i], i);
  }
  return [];
}`;
console.log("DETECTION",detectSignals(sample));
