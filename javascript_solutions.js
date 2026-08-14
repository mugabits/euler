#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "data");

function readData(filename) {
  return fs.readFileSync(path.join(DATA, filename), "utf8").trim();
}

function primesUpTo(limit) {
  const sieve = new Uint8Array(limit);
  sieve.fill(1, 2);
  for (let number = 2; number * number < limit; number += 1) {
    if (sieve[number]) {
      for (let multiple = number * number; multiple < limit; multiple += number) {
        sieve[multiple] = 0;
      }
    }
  }
  const primes = [];
  for (let number = 2; number < limit; number += 1) {
    if (sieve[number]) primes.push(number);
  }
  return primes;
}

function isPrime(number) {
  if (number < 2 || !Number.isInteger(number)) return false;
  for (const prime of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) {
    if (number % prime === 0) return number === prime;
  }
  for (let divisor = 41; divisor * divisor <= number; divisor += 2) {
    if (number % divisor === 0) return false;
  }
  return true;
}

function gcd(left, right) {
  while (right !== 0) [left, right] = [right, left % right];
  return Math.abs(left);
}

function factorial(number) {
  let result = 1;
  for (let value = 2; value <= number; value += 1) result *= value;
  return result;
}

function factorialBigInt(number) {
  let result = 1n;
  for (let value = 2n; value <= BigInt(number); value += 1n) result *= value;
  return result;
}

function properDivisorSums(limit) {
  const sums = new Uint32Array(limit);
  for (let divisor = 1; divisor <= Math.floor(limit / 2); divisor += 1) {
    for (let multiple = divisor * 2; multiple < limit; multiple += divisor) {
      sums[multiple] += divisor;
    }
  }
  return sums;
}

function* combinations(values, size, start = 0, chosen = []) {
  if (chosen.length === size) {
    yield chosen.slice();
    return;
  }
  for (let index = start; index <= values.length - (size - chosen.length); index += 1) {
    chosen.push(values[index]);
    yield* combinations(values, size, index + 1, chosen);
    chosen.pop();
  }
}

function* permutations(values, size = values.length, prefix = []) {
  if (prefix.length === size) {
    yield prefix.slice();
    return;
  }
  for (let index = 0; index < values.length; index += 1) {
    const remaining = values.slice(0, index).concat(values.slice(index + 1));
    prefix.push(values[index]);
    yield* permutations(remaining, size, prefix);
    prefix.pop();
  }
}

function problem001() {
  let total = 0;
  for (let number = 0; number < 1000; number += 1) {
    if (number % 3 === 0 || number % 5 === 0) total += number;
  }
  return total;
}

function problem002() {
  let total = 0;
  let previous = 1;
  let current = 2;
  while (current <= 4_000_000) {
    if (current % 2 === 0) total += current;
    [previous, current] = [current, previous + current];
  }
  return total;
}

function problem003() {
  let remaining = 600_851_475_143;
  let factor = 2;
  while (factor * factor <= remaining) {
    while (remaining % factor === 0) remaining /= factor;
    factor += factor === 2 ? 1 : 2;
  }
  return remaining;
}

function problem004() {
  let largest = 0;
  for (let left = 999; left >= 100; left -= 1) {
    if (left * 999 <= largest) break;
    for (let right = left; right >= 100; right -= 1) {
      const product = left * right;
      if (product <= largest) break;
      const text = String(product);
      if (text === [...text].reverse().join("")) largest = product;
    }
  }
  return largest;
}

function problem005() {
  let result = 1;
  for (let number = 2; number <= 20; number += 1) result = (result * number) / gcd(result, number);
  return result;
}

function problem006() {
  const total = (100 * 101) / 2;
  const squareTotal = (100 * 101 * 201) / 6;
  return total * total - squareTotal;
}

function problem007() {
  return primesUpTo(200_000)[10_000];
}

function problem008() {
  const digits = readData("0008_series.txt").replace(/\s/g, "");
  let best = 0;
  for (let index = 0; index <= digits.length - 13; index += 1) {
    let product = 1;
    for (const digit of digits.slice(index, index + 13)) product *= Number(digit);
    best = Math.max(best, product);
  }
  return best;
}

function problem009() {
  for (let a = 1; a < 334; a += 1) {
    for (let b = a + 1; b <= Math.floor((1000 - a) / 2); b += 1) {
      const c = 1000 - a - b;
      if (a * a + b * b === c * c) return a * b * c;
    }
  }
  throw new Error("Pythagorean triplet not found");
}

function problem010() {
  return primesUpTo(2_000_000).reduce((total, prime) => total + prime, 0);
}

function problem011() {
  const grid = readData("0011_grid.txt").split("\n").map((row) => row.split(/\s+/).map(Number));
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  let best = 0;
  for (let row = 0; row < grid.length; row += 1) {
    for (let column = 0; column < grid[row].length; column += 1) {
      for (const [rowStep, columnStep] of directions) {
        const endRow = row + 3 * rowStep;
        const endColumn = column + 3 * columnStep;
        if (endRow >= 0 && endRow < grid.length && endColumn >= 0 && endColumn < grid[row].length) {
          let product = 1;
          for (let offset = 0; offset < 4; offset += 1) {
            product *= grid[row + offset * rowStep][column + offset * columnStep];
          }
          best = Math.max(best, product);
        }
      }
    }
  }
  return best;
}

function divisorCount(input) {
  let number = input;
  let count = 1;
  let divisor = 2;
  while (divisor * divisor <= number) {
    let exponent = 0;
    while (number % divisor === 0) {
      number /= divisor;
      exponent += 1;
    }
    count *= exponent + 1;
    divisor += divisor === 2 ? 1 : 2;
  }
  return count * (number > 1 ? 2 : 1);
}

function problem012() {
  let index = 1;
  let triangle = 1;
  while (divisorCount(triangle) <= 500) {
    index += 1;
    triangle += index;
  }
  return triangle;
}

function problem013() {
  const total = readData("0013_numbers.txt").split(/\s+/).reduce((sum, value) => sum + BigInt(value), 0n);
  return Number(String(total).slice(0, 10));
}

function problem014() {
  const lengths = new Map([[1, 1]]);
  let bestStart = 1;
  let bestLength = 1;
  for (let start = 2; start < 1_000_000; start += 1) {
    let value = start;
    const path = [];
    while (!lengths.has(value)) {
      path.push(value);
      value = value % 2 === 0 ? value / 2 : 3 * value + 1;
    }
    let length = lengths.get(value);
    for (let index = path.length - 1; index >= 0; index -= 1) {
      length += 1;
      lengths.set(path[index], length);
    }
    if (lengths.get(start) > bestLength) {
      bestStart = start;
      bestLength = lengths.get(start);
    }
  }
  return bestStart;
}

function problem015() {
  let result = 1n;
  for (let value = 1n; value <= 20n; value += 1n) result = (result * (20n + value)) / value;
  return result;
}

function problem016() {
  return [...(2n ** 1000n).toString()].reduce((sum, digit) => sum + Number(digit), 0);
}

function problem017() {
  const ones = [0, 3, 3, 5, 4, 4, 3, 5, 5, 4];
  const teens = [3, 6, 6, 8, 8, 7, 7, 9, 8, 8];
  const tens = [0, 0, 6, 6, 5, 5, 5, 7, 6, 6];
  function letterCount(input) {
    let number = input;
    if (number === 1000) return "onethousand".length;
    let count = 0;
    if (number >= 100) {
      count += ones[Math.floor(number / 100)] + "hundred".length;
      if (number % 100) count += "and".length;
      number %= 100;
    }
    if (number >= 20) count += tens[Math.floor(number / 10)] + ones[number % 10];
    else if (number >= 10) count += teens[number - 10];
    else count += ones[number];
    return count;
  }
  let total = 0;
  for (let number = 1; number <= 1000; number += 1) total += letterCount(number);
  return total;
}

function maximumTrianglePath(filename) {
  const rows = readData(filename).split("\n").map((row) => row.split(/\s+/).map(Number));
  let totals = rows.at(-1).slice();
  for (let row = rows.length - 2; row >= 0; row -= 1) {
    totals = rows[row].map((value, index) => value + Math.max(totals[index], totals[index + 1]));
  }
  return totals[0];
}

function problem018() {
  return maximumTrianglePath("0018_triangle.txt");
}

function problem019() {
  let count = 0;
  for (let year = 1901; year <= 2000; year += 1) {
    for (let month = 0; month < 12; month += 1) {
      if (new Date(Date.UTC(year, month, 1)).getUTCDay() === 0) count += 1;
    }
  }
  return count;
}

function problem020() {
  return [...factorialBigInt(100).toString()].reduce((sum, digit) => sum + Number(digit), 0);
}

function problem021() {
  const sums = properDivisorSums(10_000);
  let total = 0;
  for (let number = 2; number < 10_000; number += 1) {
    const partner = sums[number];
    if (partner !== number && partner < sums.length && sums[partner] === number) total += number;
  }
  return total;
}

function quotedWords(filename) {
  return readData(filename).replaceAll('"', "").split(",");
}

function wordValue(word) {
  return [...word].reduce((sum, character) => sum + character.charCodeAt(0) - 64, 0);
}

function problem022() {
  return quotedWords("0022_names.txt").sort().reduce((sum, name, index) => sum + (index + 1) * wordValue(name), 0);
}

function problem023() {
  const limit = 28_123;
  const sums = properDivisorSums(limit + 1);
  const abundant = [];
  for (let number = 12; number <= limit; number += 1) {
    if (sums[number] > number) abundant.push(number);
  }
  const expressible = new Uint8Array(limit + 1);
  for (let leftIndex = 0; leftIndex < abundant.length; leftIndex += 1) {
    for (let rightIndex = leftIndex; rightIndex < abundant.length; rightIndex += 1) {
      const total = abundant[leftIndex] + abundant[rightIndex];
      if (total > limit) break;
      expressible[total] = 1;
    }
  }
  let total = 0;
  for (let number = 1; number <= limit; number += 1) if (!expressible[number]) total += number;
  return total;
}

function problem024() {
  const remaining = [..."0123456789"];
  let index = 999_999;
  let result = "";
  for (let positionsLeft = 9; positionsLeft >= 0; positionsLeft -= 1) {
    const block = factorial(positionsLeft);
    const choice = Math.floor(index / block);
    index %= block;
    result += remaining.splice(choice, 1)[0];
  }
  return Number(result);
}

function problem025() {
  let previous = 1n;
  let current = 1n;
  let index = 2;
  while (current.toString().length < 1000) {
    [previous, current] = [current, previous + current];
    index += 1;
  }
  return index;
}

function problem026() {
  let bestDenominator = 0;
  let bestLength = 0;
  for (let denominator = 2; denominator < 1000; denominator += 1) {
    const positions = new Map();
    let remainder = 1 % denominator;
    let position = 0;
    while (remainder && !positions.has(remainder)) {
      positions.set(remainder, position);
      remainder = (remainder * 10) % denominator;
      position += 1;
    }
    const cycleLength = remainder === 0 ? 0 : position - positions.get(remainder);
    if (cycleLength > bestLength) {
      bestDenominator = denominator;
      bestLength = cycleLength;
    }
  }
  return bestDenominator;
}

function problem027() {
  let bestLength = 0;
  let bestProduct = 0;
  for (let a = -999; a < 1000; a += 1) {
    for (const b of primesUpTo(1001)) {
      let length = 0;
      while (isPrime(length * length + a * length + b)) length += 1;
      if (length > bestLength) {
        bestLength = length;
        bestProduct = a * b;
      }
    }
  }
  return bestProduct;
}

function problem028() {
  let total = 1;
  for (let side = 3; side <= 1001; side += 2) total += 4 * side * side - 6 * (side - 1);
  return total;
}

function problem029() {
  const terms = new Set();
  for (let base = 2n; base <= 100n; base += 1n) {
    for (let exponent = 2n; exponent <= 100n; exponent += 1n) terms.add((base ** exponent).toString());
  }
  return terms.size;
}

function problem030() {
  const powers = Array.from({ length: 10 }, (_, digit) => digit ** 5);
  let total = 0;
  for (let number = 2; number <= 6 * powers[9]; number += 1) {
    const sum = [...String(number)].reduce((value, digit) => value + powers[Number(digit)], 0);
    if (sum === number) total += number;
  }
  return total;
}

function problem031() {
  const ways = Array(201).fill(0);
  ways[0] = 1;
  for (const coin of [1, 2, 5, 10, 20, 50, 100, 200]) {
    for (let total = coin; total <= 200; total += 1) ways[total] += ways[total - coin];
  }
  return ways[200];
}

function problem032() {
  const products = new Set();
  for (let left = 2; left < 100; left += 1) {
    const start = left < 10 ? 123 : 12;
    for (let right = start; right <= Math.floor(10_000 / left); right += 1) {
      const product = left * right;
      const text = `${left}${right}${product}`;
      if (text.length > 9) break;
      if (text.length === 9 && new Set(text).size === 9 && !text.includes("0")) products.add(product);
    }
  }
  return [...products].reduce((sum, product) => sum + product, 0);
}

function problem033() {
  let numeratorProduct = 1;
  let denominatorProduct = 1;
  for (let numerator = 10; numerator < 100; numerator += 1) {
    for (let denominator = numerator + 1; denominator < 100; denominator += 1) {
      const numeratorText = String(numerator);
      const denominatorText = String(denominator);
      for (const digit of new Set(numeratorText)) {
        if (digit === "0" || !denominatorText.includes(digit)) continue;
        const reducedNumerator = Number(numeratorText.replace(digit, ""));
        const reducedDenominator = Number(denominatorText.replace(digit, ""));
        if (reducedDenominator && numerator * reducedDenominator === denominator * reducedNumerator) {
          numeratorProduct *= numerator;
          denominatorProduct *= denominator;
        }
      }
    }
  }
  return denominatorProduct / gcd(numeratorProduct, denominatorProduct);
}

function problem034() {
  const digitFactorials = Array.from({ length: 10 }, (_, digit) => factorial(digit));
  let total = 0;
  for (let number = 10; number <= 7 * digitFactorials[9]; number += 1) {
    const sum = [...String(number)].reduce((value, digit) => value + digitFactorials[Number(digit)], 0);
    if (sum === number) total += number;
  }
  return total;
}

function problem035() {
  const primes = primesUpTo(1_000_000);
  const primeSet = new Set(primes);
  let count = 0;
  for (const prime of primes) {
    const text = String(prime);
    let circular = true;
    for (let index = 0; index < text.length; index += 1) {
      if (!primeSet.has(Number(text.slice(index) + text.slice(0, index)))) circular = false;
    }
    if (circular) count += 1;
  }
  return count;
}

function problem036() {
  let total = 0;
  for (let number = 1; number < 1_000_000; number += 1) {
    const decimal = String(number);
    const binary = number.toString(2);
    if (decimal === [...decimal].reverse().join("") && binary === [...binary].reverse().join("")) total += number;
  }
  return total;
}

function problem037() {
  let total = 0;
  let found = 0;
  let number = 11;
  while (found < 11) {
    const text = String(number);
    let truncatable = isPrime(number);
    for (let index = 1; truncatable && index < text.length; index += 1) {
      truncatable = isPrime(Number(text.slice(index))) && isPrime(Number(text.slice(0, index)));
    }
    if (truncatable) {
      total += number;
      found += 1;
    }
    number += 2;
  }
  return total;
}

function problem038() {
  let best = 0;
  for (let number = 1; number < 10_000; number += 1) {
    let concatenated = "";
    let multiplier = 1;
    while (concatenated.length < 9) {
      concatenated += number * multiplier;
      multiplier += 1;
    }
    if (multiplier > 2 && concatenated.length === 9 && new Set(concatenated).size === 9 && !concatenated.includes("0")) {
      best = Math.max(best, Number(concatenated));
    }
  }
  return best;
}

function problem039() {
  const counts = new Uint16Array(1001);
  for (let a = 1; a < 334; a += 1) {
    for (let b = a; b <= Math.floor((1000 - a) / 2); b += 1) {
      const cSquared = a * a + b * b;
      const c = Math.floor(Math.sqrt(cSquared));
      const perimeter = a + b + c;
      if (c * c === cSquared && perimeter <= 1000) counts[perimeter] += 1;
    }
  }
  let best = 0;
  for (let perimeter = 1; perimeter <= 1000; perimeter += 1) {
    if (counts[perimeter] > counts[best]) best = perimeter;
  }
  return best;
}

function problem040() {
  let digits = "";
  for (let number = 1; digits.length < 1_000_000; number += 1) digits += number;
  return [1, 10, 100, 1000, 10_000, 100_000, 1_000_000]
    .reduce((product, position) => product * Number(digits[position - 1]), 1);
}

function problem041() {
  for (let length = 7; length >= 1; length -= 1) {
    const digits = Array.from({ length }, (_, index) => length - index);
    for (const candidate of permutations(digits)) {
      const number = Number(candidate.join(""));
      if (isPrime(number)) return number;
    }
  }
  throw new Error("Pandigital prime not found");
}

function problem042() {
  const values = quotedWords("0042_words.txt").map(wordValue);
  const maximum = Math.max(...values);
  const triangles = new Set();
  for (let number = 1; (number * (number + 1)) / 2 <= maximum; number += 1) triangles.add((number * (number + 1)) / 2);
  return values.filter((value) => triangles.has(value)).length;
}

function problem043() {
  const divisors = [17, 13, 11, 7, 5, 3, 2];
  let endings = [];
  for (let number = 17; number < 1000; number += 17) {
    const text = String(number).padStart(3, "0");
    if (new Set(text).size === 3) endings.push(text);
  }
  for (const divisor of divisors.slice(1)) {
    const nextEndings = [];
    for (const ending of endings) {
      for (const digit of "0123456789") {
        if (!ending.includes(digit) && Number(digit + ending.slice(0, 2)) % divisor === 0) nextEndings.push(digit + ending);
      }
    }
    endings = nextEndings;
  }
  let total = 0;
  for (const ending of endings) {
    const missing = [..."0123456789"].find((digit) => !ending.includes(digit));
    if (missing !== "0") total += Number(missing + ending);
  }
  return total;
}

function isPentagonal(number) {
  const root = Math.floor(Math.sqrt(24 * number + 1));
  return root * root === 24 * number + 1 && (root + 1) % 6 === 0;
}

function problem044() {
  const pentagonal = [];
  for (let index = 1; ; index += 1) {
    const current = (index * (3 * index - 1)) / 2;
    for (let previousIndex = pentagonal.length - 1; previousIndex >= 0; previousIndex -= 1) {
      const previous = pentagonal[previousIndex];
      const difference = current - previous;
      if (isPentagonal(difference) && isPentagonal(current + previous)) return difference;
    }
    pentagonal.push(current);
  }
}

function problem045() {
  for (let index = 144; ; index += 1) {
    const hexagonal = index * (2 * index - 1);
    if (isPentagonal(hexagonal)) return hexagonal;
  }
}

function problem046() {
  const primeSet = new Set(primesUpTo(100_000));
  for (let composite = 9; ; composite += 2) {
    if (primeSet.has(composite)) continue;
    let representable = false;
    for (let square = 1; 2 * square * square < composite; square += 1) {
      if (primeSet.has(composite - 2 * square * square)) representable = true;
    }
    if (!representable) return composite;
  }
}

function problem047() {
  const limit = 200_000;
  const counts = new Uint8Array(limit);
  for (let prime = 2; prime < limit; prime += 1) {
    if (counts[prime] === 0) {
      for (let multiple = prime; multiple < limit; multiple += prime) counts[multiple] += 1;
    }
  }
  let consecutive = 0;
  for (let number = 2; number < limit; number += 1) {
    consecutive = counts[number] === 4 ? consecutive + 1 : 0;
    if (consecutive === 4) return number - 3;
  }
  throw new Error("Consecutive factors not found");
}

function modPow(base, exponent, modulus) {
  let result = 1n;
  let value = BigInt(base) % BigInt(modulus);
  let power = BigInt(exponent);
  const mod = BigInt(modulus);
  while (power > 0n) {
    if (power % 2n) result = (result * value) % mod;
    value = (value * value) % mod;
    power /= 2n;
  }
  return result;
}

function problem048() {
  const modulus = 10n ** 10n;
  let total = 0n;
  for (let number = 1n; number <= 1000n; number += 1n) total = (total + modPow(number, number, modulus)) % modulus;
  return total;
}

function problem049() {
  const groups = new Map();
  for (const prime of primesUpTo(10_000).filter((value) => value >= 1000)) {
    const key = [...String(prime)].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(prime);
  }
  for (const group of groups.values()) {
    const members = new Set(group);
    for (const [left, middle] of combinations(group, 2)) {
      const right = 2 * middle - left;
      if (members.has(right) && left !== 1487) return BigInt(`${left}${middle}${right}`);
    }
  }
  throw new Error("Prime permutation sequence not found");
}

function problem050() {
  const limit = 1_000_000;
  const primes = primesUpTo(limit);
  const primeSet = new Set(primes);
  const prefix = [0];
  for (const prime of primes) prefix.push(prefix.at(-1) + prime);
  let bestPrime = 0;
  let bestLength = 0;
  for (let start = 0; start < primes.length; start += 1) {
    for (let end = start + bestLength + 1; end < prefix.length; end += 1) {
      const total = prefix[end] - prefix[start];
      if (total >= limit) break;
      if (primeSet.has(total)) {
        bestPrime = total;
        bestLength = end - start;
      }
    }
  }
  return bestPrime;
}

function problem051() {
  const primeSet = new Set(primesUpTo(1_000_000));
  for (const prime of [...primeSet].sort((left, right) => left - right)) {
    const text = String(prime);
    for (const digit of new Set(text.slice(0, -1))) {
      const positions = [];
      for (let index = 0; index < text.length; index += 1) if (text[index] === digit) positions.push(index);
      for (let size = 1; size <= positions.length; size += 1) {
        for (const replaced of combinations(positions, size)) {
          const family = [];
          for (const replacement of "0123456789") {
            if (replaced[0] === 0 && replacement === "0") continue;
            const candidate = [...text];
            for (const index of replaced) candidate[index] = replacement;
            const number = Number(candidate.join(""));
            if (primeSet.has(number)) family.push(number);
          }
          if (family.length === 8 && prime === Math.min(...family)) return prime;
        }
      }
    }
  }
  throw new Error("Eight-prime family not found");
}

function problem052() {
  for (let number = 1; ; number += 1) {
    const signature = [...String(number)].sort().join("");
    let matches = true;
    for (let multiplier = 2; multiplier <= 6; multiplier += 1) {
      if ([...String(multiplier * number)].sort().join("") !== signature) matches = false;
    }
    if (matches) return number;
  }
}

function binomial(n, r) {
  let result = 1;
  const count = Math.min(r, n - r);
  for (let value = 1; value <= count; value += 1) result = (result * (n - count + value)) / value;
  return result;
}

function problem053() {
  let count = 0;
  for (let n = 1; n <= 100; n += 1) {
    for (let r = 0; r <= n; r += 1) if (binomial(n, r) > 1_000_000) count += 1;
  }
  return count;
}

function compareArrays(left, right) {
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] ?? -1) - (right[index] ?? -1);
    if (difference) return difference;
  }
  return 0;
}

function pokerRank(hand) {
  const values = "--23456789TJQKA";
  const ranks = hand.map((card) => values.indexOf(card[0])).sort((a, b) => b - a);
  const counts = new Map();
  for (const rank of ranks) counts.set(rank, (counts.get(rank) ?? 0) + 1);
  const groups = [...counts].map(([rank, count]) => [count, rank]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const flush = new Set(hand.map((card) => card[1])).size === 1;
  let unique = [...counts.keys()].sort((a, b) => b - a);
  if (unique.join(",") === "14,5,4,3,2") unique = [5, 4, 3, 2, 1];
  const straight = unique.length === 5 && unique[0] - unique.at(-1) === 4;
  if (straight && flush) return [8, unique[0]];
  if (groups[0][0] === 4) return [7, groups[0][1], groups[1][1]];
  if (groups.map((group) => group[0]).join(",") === "3,2") return [6, groups[0][1], groups[1][1]];
  if (flush) return [5, ...ranks];
  if (straight) return [4, unique[0]];
  if (groups[0][0] === 3) return [3, ...groups.map((group) => group[1])];
  if (groups.slice(0, 2).map((group) => group[0]).join(",") === "2,2") return [2, ...groups.map((group) => group[1])];
  if (groups[0][0] === 2) return [1, ...groups.map((group) => group[1])];
  return [0, ...ranks];
}

function problem054() {
  let wins = 0;
  for (const line of readData("0054_poker.txt").split("\n")) {
    const cards = line.split(/\s+/);
    if (compareArrays(pokerRank(cards.slice(0, 5)), pokerRank(cards.slice(5))) > 0) wins += 1;
  }
  return wins;
}

function problem055() {
  let count = 0;
  for (let number = 1; number < 10_000; number += 1) {
    let value = BigInt(number);
    let palindrome = false;
    for (let iteration = 0; iteration < 50; iteration += 1) {
      value += BigInt([...value.toString()].reverse().join(""));
      const text = value.toString();
      if (text === [...text].reverse().join("")) {
        palindrome = true;
        break;
      }
    }
    if (!palindrome) count += 1;
  }
  return count;
}

function problem056() {
  let best = 0;
  for (let base = 1n; base < 100n; base += 1n) {
    for (let exponent = 1n; exponent < 100n; exponent += 1n) {
      const sum = [...(base ** exponent).toString()].reduce((total, digit) => total + Number(digit), 0);
      best = Math.max(best, sum);
    }
  }
  return best;
}

function problem057() {
  let numerator = 3n;
  let denominator = 2n;
  let count = 0;
  for (let expansion = 0; expansion < 1000; expansion += 1) {
    if (numerator.toString().length > denominator.toString().length) count += 1;
    [numerator, denominator] = [numerator + 2n * denominator, numerator + denominator];
  }
  return count;
}

function problem058() {
  let primeCount = 0;
  let diagonalCount = 1;
  for (let side = 3; ; side += 2) {
    const square = side * side;
    const step = side - 1;
    for (let corner = 1; corner < 4; corner += 1) if (isPrime(square - corner * step)) primeCount += 1;
    diagonalCount += 4;
    if (primeCount * 10 < diagonalCount) return side;
  }
}

function problem059() {
  const cipher = readData("0059_cipher.txt").split(",").map(Number);
  const common = new Set(" etaoinshrdluETAOINSHRDLU");
  let bestScore = -Infinity;
  let bestPlaintext = [];
  for (let first = 97; first <= 122; first += 1) {
    for (let second = 97; second <= 122; second += 1) {
      for (let third = 97; third <= 122; third += 1) {
        const key = [first, second, third];
        const plaintext = cipher.map((value, index) => value ^ key[index % 3]);
        if (plaintext.some((value) => value < 9 || (value > 13 && value < 32) || value > 126)) continue;
        const text = String.fromCharCode(...plaintext);
        let score = [...text].filter((character) => common.has(character)).length;
        score += 4 * (text.match(/ the /g) ?? []).length + 3 * (text.match(/ and /g) ?? []).length;
        if (score > bestScore) {
          bestScore = score;
          bestPlaintext = plaintext;
        }
      }
    }
  }
  return bestPlaintext.reduce((sum, value) => sum + value, 0);
}

function problem060() {
  const primes = primesUpTo(10_000).filter((prime) => prime !== 2 && prime !== 5);
  const cache = new Map();
  function compatible(left, right) {
    const key = `${left},${right}`;
    if (!cache.has(key)) cache.set(key, isPrime(Number(`${left}${right}`)) && isPrime(Number(`${right}${left}`)));
    return cache.get(key);
  }
  let best = Infinity;
  function search(clique, candidates) {
    if (clique.length === 5) {
      best = Math.min(best, clique.reduce((sum, prime) => sum + prime, 0));
      return;
    }
    const needed = 5 - clique.length;
    const cliqueSum = clique.reduce((sum, prime) => sum + prime, 0);
    for (let index = 0; index < candidates.length; index += 1) {
      const prime = candidates[index];
      if (cliqueSum + prime * needed >= best) break;
      const nextCandidates = candidates.slice(index + 1).filter((candidate) => compatible(prime, candidate));
      if (nextCandidates.length >= needed - 1) search(clique.concat(prime), nextCandidates);
    }
  }
  search([], primes);
  return best;
}

function problem061() {
  const formulas = {
    3: (n) => (n * (n + 1)) / 2,
    4: (n) => n * n,
    5: (n) => (n * (3 * n - 1)) / 2,
    6: (n) => n * (2 * n - 1),
    7: (n) => (n * (5 * n - 3)) / 2,
    8: (n) => n * (3 * n - 2),
  };
  const polygonals = {};
  for (const [kind, formula] of Object.entries(formulas)) {
    polygonals[kind] = [];
    for (let index = 1; formula(index) < 10_000; index += 1) {
      const value = formula(index);
      if (value >= 1000 && value % 100 >= 10) polygonals[kind].push(value);
    }
  }
  function search(chain, kinds) {
    if (kinds.length === 0) return chain.at(-1) % 100 === Math.floor(chain[0] / 100) ? chain : null;
    const suffix = chain.at(-1) % 100;
    for (const kind of kinds) {
      for (const value of polygonals[kind]) {
        if (Math.floor(value / 100) === suffix) {
          const result = search(chain.concat(value), kinds.filter((candidate) => candidate !== kind));
          if (result) return result;
        }
      }
    }
    return null;
  }
  for (const first of polygonals[8]) {
    const result = search([first], [3, 4, 5, 6, 7]);
    if (result) return result.reduce((sum, value) => sum + value, 0);
  }
  throw new Error("Cyclic polygonal chain not found");
}

function problem062() {
  let groups = new Map();
  let digits = 1;
  for (let number = 1; ; number += 1) {
    const cube = number ** 3;
    if (String(cube).length > digits) {
      const matches = [...groups.values()].filter((values) => values.length === 5);
      if (matches.length) return Math.min(...matches.map((values) => values[0]));
      groups = new Map();
      digits += 1;
    }
    const key = [...String(cube)].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(cube);
  }
}

function problem063() {
  let count = 0;
  for (let exponent = 1n; ; exponent += 1n) {
    let matches = 0;
    for (let base = 1n; base < 10n; base += 1n) if ((base ** exponent).toString().length === Number(exponent)) matches += 1;
    if (matches === 0) return count;
    count += matches;
  }
}

function continuedFractionPeriod(number) {
  const root = Math.floor(Math.sqrt(number));
  if (root * root === number) return [];
  let m = 0;
  let denominator = 1;
  let a = root;
  const period = [];
  do {
    m = denominator * a - m;
    denominator = (number - m * m) / denominator;
    a = Math.floor((root + m) / denominator);
    period.push(a);
  } while (a !== 2 * root);
  return period;
}

function problem064() {
  let count = 0;
  for (let number = 2; number <= 10_000; number += 1) count += continuedFractionPeriod(number).length % 2;
  return count;
}

function problem065() {
  const terms = [2n];
  for (let index = 1; index < 100; index += 1) terms.push(index % 3 === 2 ? BigInt(2 * Math.floor((index + 1) / 3)) : 1n);
  let numerator = 1n;
  let denominator = 0n;
  for (let index = terms.length - 1; index >= 0; index -= 1) {
    [numerator, denominator] = [terms[index] * numerator + denominator, numerator];
  }
  return [...numerator.toString()].reduce((sum, digit) => sum + Number(digit), 0);
}

function problem066() {
  let bestD = 0;
  let bestX = 0n;
  for (let d = 2; d <= 1000; d += 1) {
    const root = Math.floor(Math.sqrt(d));
    if (root * root === d) continue;
    let m = 0;
    let fractionDenominator = 1;
    let a = root;
    let previousNumerator = 1n;
    let numerator = BigInt(a);
    let previousDenominator = 0n;
    let denominator = 1n;
    while (numerator * numerator - BigInt(d) * denominator * denominator !== 1n) {
      m = fractionDenominator * a - m;
      fractionDenominator = (d - m * m) / fractionDenominator;
      a = Math.floor((root + m) / fractionDenominator);
      [previousNumerator, numerator] = [numerator, BigInt(a) * numerator + previousNumerator];
      [previousDenominator, denominator] = [denominator, BigInt(a) * denominator + previousDenominator];
    }
    if (numerator > bestX) {
      bestD = d;
      bestX = numerator;
    }
  }
  return bestD;
}

function problem067() {
  return maximumTrianglePath("0067_triangle.txt");
}

function problem068() {
  const digits = Array.from({ length: 10 }, (_, index) => index + 1);
  let best = "";
  for (const inner of permutations(digits, 5)) {
    const innerSet = new Set(inner);
    const remaining = digits.filter((digit) => !innerSet.has(digit));
    for (const firstOuter of remaining) {
      const target = firstOuter + inner[0] + inner[1];
      const outer = [firstOuter];
      const available = new Set(remaining.filter((digit) => digit !== firstOuter));
      let valid = true;
      for (let index = 1; index < 5; index += 1) {
        const required = target - inner[index] - inner[(index + 1) % 5];
        if (!available.has(required)) {
          valid = false;
          break;
        }
        outer.push(required);
        available.delete(required);
      }
      if (valid && firstOuter === Math.min(...outer)) {
        let text = "";
        for (let index = 0; index < 5; index += 1) text += `${outer[index]}${inner[index]}${inner[(index + 1) % 5]}`;
        if (text.length === 16 && text > best) best = text;
      }
    }
  }
  return BigInt(best);
}

function problem069() {
  let product = 1;
  for (const prime of primesUpTo(100)) {
    if (product * prime > 1_000_000) return product;
    product *= prime;
  }
  throw new Error("Prime product bound not reached");
}

function problem070() {
  const limit = 10_000_000;
  const phi = new Uint32Array(limit);
  for (let number = 0; number < limit; number += 1) phi[number] = number;
  for (let prime = 2; prime < limit; prime += 1) {
    if (phi[prime] === prime) {
      for (let multiple = prime; multiple < limit; multiple += prime) phi[multiple] -= Math.floor(phi[multiple] / prime);
    }
  }
  let bestNumber = 0;
  let bestPhi = 1;
  for (let number = 2; number < limit; number += 1) {
    const value = phi[number];
    if ([...String(number)].sort().join("") === [...String(value)].sort().join("")
      && (bestNumber === 0 || number * bestPhi < bestNumber * value)) {
      bestNumber = number;
      bestPhi = value;
    }
  }
  return bestNumber;
}

function problem071() {
  let bestNumerator = 0;
  let bestDenominator = 1;
  for (let denominator = 2; denominator <= 1_000_000; denominator += 1) {
    const numerator = Math.floor((3 * denominator - 1) / 7);
    if (gcd(numerator, denominator) === 1 && numerator * bestDenominator > bestNumerator * denominator) {
      bestNumerator = numerator;
      bestDenominator = denominator;
    }
  }
  return bestNumerator;
}

function problem072() {
  const limit = 1_000_000;
  const phi = new Uint32Array(limit + 1);
  for (let number = 0; number <= limit; number += 1) phi[number] = number;
  for (let prime = 2; prime <= limit; prime += 1) {
    if (phi[prime] === prime) {
      for (let multiple = prime; multiple <= limit; multiple += prime) phi[multiple] -= Math.floor(phi[multiple] / prime);
    }
  }
  let total = 0;
  for (let number = 2; number <= limit; number += 1) total += phi[number];
  return total;
}

function problem073() {
  let count = 0;
  const stack = [[1, 3, 1, 2]];
  while (stack.length) {
    const [leftNumerator, leftDenominator, rightNumerator, rightDenominator] = stack.pop();
    const middleNumerator = leftNumerator + rightNumerator;
    const middleDenominator = leftDenominator + rightDenominator;
    if (middleDenominator <= 12_000) {
      count += 1;
      stack.push([leftNumerator, leftDenominator, middleNumerator, middleDenominator]);
      stack.push([middleNumerator, middleDenominator, rightNumerator, rightDenominator]);
    }
  }
  return count;
}

function problem074() {
  const digitFactorials = Array.from({ length: 10 }, (_, digit) => factorial(digit));
  const cache = new Map();
  const nextValue = (number) => [...String(number)].reduce((sum, digit) => sum + digitFactorials[Number(digit)], 0);
  function chainLength(start) {
    const path = [];
    const positions = new Map();
    let value = start;
    while (!cache.has(value) && !positions.has(value)) {
      positions.set(value, path.length);
      path.push(value);
      value = nextValue(value);
    }
    if (cache.has(value)) {
      let length = cache.get(value);
      for (let index = path.length - 1; index >= 0; index -= 1) {
        length += 1;
        cache.set(path[index], length);
      }
    } else {
      const cycleStart = positions.get(value);
      const cycleLength = path.length - cycleStart;
      for (const item of path.slice(cycleStart)) cache.set(item, cycleLength);
      let length = cycleLength;
      for (let index = cycleStart - 1; index >= 0; index -= 1) {
        length += 1;
        cache.set(path[index], length);
      }
    }
    return cache.get(start);
  }
  let count = 0;
  for (let number = 1; number < 1_000_000; number += 1) if (chainLength(number) === 60) count += 1;
  return count;
}

function problem075() {
  const limit = 1_500_000;
  const counts = new Uint8Array(limit + 1);
  for (let m = 2; 2 * m * (m + 1) <= limit; m += 1) {
    for (let n = 1; n < m; n += 1) {
      if ((m - n) % 2 === 1 && gcd(m, n) === 1) {
        const primitive = 2 * m * (m + n);
        for (let perimeter = primitive; perimeter <= limit; perimeter += primitive) {
          if (counts[perimeter] < 2) counts[perimeter] += 1;
        }
      }
    }
  }
  return counts.reduce((count, value) => count + (value === 1), 0);
}

function problem076() {
  const ways = Array(101).fill(0);
  ways[0] = 1;
  for (let part = 1; part < 100; part += 1) {
    for (let total = part; total <= 100; total += 1) ways[total] += ways[total - part];
  }
  return ways[100];
}

function problem077() {
  for (let number = 2; ; number += 1) {
    const ways = Array(number + 1).fill(0);
    ways[0] = 1;
    for (const prime of primesUpTo(number + 1)) {
      for (let total = prime; total <= number; total += 1) ways[total] += ways[total - prime];
    }
    if (ways[number] > 5000) return number;
  }
}

function problem078() {
  const modulus = 1_000_000;
  const partitions = [1];
  for (let number = 1; ; number += 1) {
    let total = 0;
    for (let k = 1; ; k += 1) {
      const pentagonal1 = (k * (3 * k - 1)) / 2;
      if (pentagonal1 > number) break;
      const sign = k % 2 ? 1 : -1;
      total += sign * partitions[number - pentagonal1];
      const pentagonal2 = (k * (3 * k + 1)) / 2;
      if (pentagonal2 <= number) total += sign * partitions[number - pentagonal2];
    }
    partitions.push(((total % modulus) + modulus) % modulus);
    if (partitions[number] === 0) return number;
  }
}

function problem079() {
  const attempts = readData("0079_keylog.txt").split("\n");
  const digits = new Set(attempts.join(""));
  const edges = new Map([...digits].map((digit) => [digit, new Set()]));
  const indegree = new Map([...digits].map((digit) => [digit, 0]));
  for (const attempt of attempts) {
    for (let index = 0; index < attempt.length - 1; index += 1) {
      const left = attempt[index];
      const right = attempt[index + 1];
      if (!edges.get(left).has(right)) {
        edges.get(left).add(right);
        indegree.set(right, indegree.get(right) + 1);
      }
    }
  }
  const available = [...digits].filter((digit) => indegree.get(digit) === 0).sort();
  let result = "";
  while (available.length) {
    const digit = available.shift();
    result += digit;
    for (const follower of [...edges.get(digit)].sort()) {
      indegree.set(follower, indegree.get(follower) - 1);
      if (indegree.get(follower) === 0) {
        available.push(follower);
        available.sort();
      }
    }
  }
  return Number(result);
}

function bigIntSqrt(number) {
  if (number < 0n) throw new Error("Square root requires a non-negative integer");
  if (number < 2n) return number;
  let left = 1n;
  let right = 1n << BigInt(Math.ceil(number.toString(2).length / 2) + 1);
  while (left + 1n < right) {
    const middle = (left + right) / 2n;
    if (middle * middle <= number) left = middle;
    else right = middle;
  }
  return left;
}

function problem080() {
  const scale = 10n ** 198n;
  let total = 0;
  for (let number = 1; number <= 100; number += 1) {
    const root = Math.floor(Math.sqrt(number));
    if (root * root !== number) {
      total += [...bigIntSqrt(BigInt(number) * scale).toString()].reduce((sum, digit) => sum + Number(digit), 0);
    }
  }
  return total;
}

function matrix(filename) {
  return readData(filename).split("\n").map((row) => row.split(",").map(Number));
}

function problem081() {
  const values = matrix("0081_matrix.txt");
  for (let row = 0; row < values.length; row += 1) {
    for (let column = 0; column < values[row].length; column += 1) {
      if (row === 0 && column === 0) continue;
      const above = row ? values[row - 1][column] : Infinity;
      const left = column ? values[row][column - 1] : Infinity;
      values[row][column] += Math.min(above, left);
    }
  }
  return values.at(-1).at(-1);
}

function problem082() {
  const values = matrix("0082_matrix.txt");
  const size = values.length;
  const costs = values.map((row) => row[0]);
  for (let column = 1; column < size; column += 1) {
    costs[0] += values[0][column];
    for (let row = 1; row < size; row += 1) costs[row] = values[row][column] + Math.min(costs[row], costs[row - 1]);
    for (let row = size - 2; row >= 0; row -= 1) costs[row] = Math.min(costs[row], values[row][column] + costs[row + 1]);
  }
  return Math.min(...costs);
}

class MinHeap {
  constructor() {
    this.values = [];
  }

  push(item) {
    this.values.push(item);
    let index = this.values.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.values[parent][0] <= item[0]) break;
      this.values[index] = this.values[parent];
      index = parent;
    }
    this.values[index] = item;
  }

  pop() {
    const root = this.values[0];
    const last = this.values.pop();
    if (this.values.length) {
      let index = 0;
      while (true) {
        let child = index * 2 + 1;
        if (child >= this.values.length) break;
        if (child + 1 < this.values.length && this.values[child + 1][0] < this.values[child][0]) child += 1;
        if (this.values[child][0] >= last[0]) break;
        this.values[index] = this.values[child];
        index = child;
      }
      this.values[index] = last;
    }
    return root;
  }

  get length() {
    return this.values.length;
  }
}

function problem083() {
  const values = matrix("0083_matrix.txt");
  const size = values.length;
  const distances = Array.from({ length: size }, () => Array(size).fill(Infinity));
  distances[0][0] = values[0][0];
  const queue = new MinHeap();
  queue.push([values[0][0], 0, 0]);
  while (queue.length) {
    const [distance, row, column] = queue.pop();
    if (distance !== distances[row][column]) continue;
    if (row === size - 1 && column === size - 1) return distance;
    for (const [nextRow, nextColumn] of [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]]) {
      if (nextRow >= 0 && nextRow < size && nextColumn >= 0 && nextColumn < size) {
        const candidate = distance + values[nextRow][nextColumn];
        if (candidate < distances[nextRow][nextColumn]) {
          distances[nextRow][nextColumn] = candidate;
          queue.push([candidate, nextRow, nextColumn]);
        }
      }
    }
  }
  throw new Error("Matrix path not found");
}

function problem084() {
  const community = new Set([2, 17, 33]);
  const chance = new Set([7, 22, 36]);
  const resolveCache = new Map();
  function resolve(position) {
    if (resolveCache.has(position)) return resolveCache.get(position);
    let outcomes;
    if (position === 30) outcomes = [[10, 1, true]];
    else if (community.has(position)) outcomes = [[0, 1 / 16, false], [10, 1 / 16, true], [position, 14 / 16, false]];
    else if (chance.has(position)) {
      const nextRailroad = [5, 15, 25, 35, 45].find((value) => value > position) % 40;
      const nextUtility = [12, 28, 52].find((value) => value > position) % 40;
      outcomes = [
        [0, 1 / 16, false], [10, 1 / 16, true], [11, 1 / 16, false],
        [24, 1 / 16, false], [39, 1 / 16, false], [5, 1 / 16, false],
        [nextRailroad, 2 / 16, false], [nextUtility, 1 / 16, false], [position, 6 / 16, false],
      ];
      for (const [destination, probability, jailed] of resolve((position - 3 + 40) % 40)) {
        outcomes.push([destination, probability / 16, jailed]);
      }
    } else outcomes = [[position, 1, false]];
    resolveCache.set(position, outcomes);
    return outcomes;
  }
  let state = Array(120).fill(0);
  state[0] = 1;
  for (let iteration = 0; iteration < 250; iteration += 1) {
    const nextState = Array(120).fill(0);
    for (let position = 0; position < 40; position += 1) {
      for (let doubles = 0; doubles < 3; doubles += 1) {
        const probability = state[position * 3 + doubles];
        if (!probability) continue;
        for (let firstDie = 1; firstDie <= 4; firstDie += 1) {
          for (let secondDie = 1; secondDie <= 4; secondDie += 1) {
            const rolledDouble = firstDie === secondDie;
            if (rolledDouble && doubles === 2) {
              nextState[10 * 3] += probability / 16;
              continue;
            }
            const nextDoubles = rolledDouble ? doubles + 1 : 0;
            const landing = (position + firstDie + secondDie) % 40;
            for (const [destination, cardProbability, jailed] of resolve(landing)) {
              nextState[destination * 3 + (jailed ? 0 : nextDoubles)] += probability * cardProbability / 16;
            }
          }
        }
      }
    }
    state = nextState;
  }
  const probabilities = Array.from({ length: 40 }, (_, position) => state.slice(position * 3, position * 3 + 3).reduce((sum, value) => sum + value, 0));
  const modal = Array.from({ length: 40 }, (_, position) => position).sort((left, right) => probabilities[right] - probabilities[left]).slice(0, 3);
  return Number(modal.map((position) => String(position).padStart(2, "0")).join(""));
}

function problem085() {
  const target = 2_000_000;
  let bestArea = 0;
  let bestDifference = target;
  for (let width = 1; width < 2000; width += 1) {
    const widthRectangles = (width * (width + 1)) / 2;
    for (let height = 1; height <= width; height += 1) {
      const rectangles = (widthRectangles * height * (height + 1)) / 2;
      const difference = Math.abs(target - rectangles);
      if (difference < bestDifference) {
        bestArea = width * height;
        bestDifference = difference;
      }
      if (rectangles > target) break;
    }
    if (widthRectangles > target && width > 100) break;
  }
  return bestArea;
}

function problem086() {
  let count = 0;
  let maximum = 0;
  while (count <= 1_000_000) {
    maximum += 1;
    for (let sideSum = 2; sideSum <= 2 * maximum; sideSum += 1) {
      const distanceSquared = maximum * maximum + sideSum * sideSum;
      if (Math.floor(Math.sqrt(distanceSquared)) ** 2 === distanceSquared) {
        count += Math.floor(sideSum / 2) - Math.max(1, sideSum - maximum) + 1;
      }
    }
  }
  return maximum;
}

function problem087() {
  const limit = 50_000_000;
  const primes = primesUpTo(Math.floor(Math.sqrt(limit)) + 1);
  const squares = primes.map((prime) => prime ** 2).filter((value) => value < limit);
  const cubes = primes.map((prime) => prime ** 3).filter((value) => value < limit);
  const fourths = primes.map((prime) => prime ** 4).filter((value) => value < limit);
  const values = new Set();
  for (const square of squares) {
    for (const cube of cubes) {
      if (square + cube >= limit) break;
      for (const fourth of fourths) {
        const total = square + cube + fourth;
        if (total >= limit) break;
        values.add(total);
      }
    }
  }
  return values.size;
}

function problem088() {
  const maximumK = 12_000;
  const minimumProducts = Array(maximumK + 1).fill(2 * maximumK);
  function search(product, total, factors, minimumFactor) {
    const k = product - total + factors;
    if (k <= maximumK) minimumProducts[k] = Math.min(minimumProducts[k], product);
    for (let factor = minimumFactor; factor <= Math.floor((2 * maximumK) / product); factor += 1) {
      const nextProduct = product * factor;
      if (nextProduct > 2 * maximumK) break;
      search(nextProduct, total + factor, factors + 1, factor);
    }
  }
  search(1, 0, 0, 2);
  return [...new Set(minimumProducts.slice(2))].reduce((sum, value) => sum + value, 0);
}

function romanValue(numeral) {
  const values = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let index = 0; index < numeral.length; index += 1) {
    const value = values[numeral[index]];
    total += index + 1 < numeral.length && value < values[numeral[index + 1]] ? -value : value;
  }
  return total;
}

function minimalRoman(input) {
  let number = input;
  const symbols = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let result = "";
  for (const [value, symbol] of symbols) {
    result += symbol.repeat(Math.floor(number / value));
    number %= value;
  }
  return result;
}

function problem089() {
  return readData("0089_roman.txt").split("\n")
    .reduce((total, numeral) => total + numeral.length - minimalRoman(romanValue(numeral)).length, 0);
}

function problem090() {
  const dice = [...combinations(Array.from({ length: 10 }, (_, digit) => digit), 6)];
  const squares = [[0, 1], [0, 4], [0, 9], [1, 6], [2, 5], [3, 6], [4, 9], [6, 4], [8, 1]];
  const contains = (die, digit) => die.includes(digit) || ([6, 9].includes(digit) && (die.includes(6) || die.includes(9)));
  let count = 0;
  for (let firstIndex = 0; firstIndex < dice.length; firstIndex += 1) {
    for (let secondIndex = firstIndex; secondIndex < dice.length; secondIndex += 1) {
      if (squares.every(([left, right]) => (contains(dice[firstIndex], left) && contains(dice[secondIndex], right))
        || (contains(dice[firstIndex], right) && contains(dice[secondIndex], left)))) count += 1;
    }
  }
  return count;
}

function problem091() {
  const size = 50;
  let total = size * size;
  for (let x = 0; x <= size; x += 1) {
    for (let y = 0; y <= size; y += 1) {
      if (x === 0 && y === 0) continue;
      const divisor = gcd(x, y);
      const stepX = y / divisor;
      const stepY = x / divisor;
      total += Math.min(stepX ? Math.floor((size - x) / stepX) : size, stepY ? Math.floor(y / stepY) : size);
      total += Math.min(stepX ? Math.floor(x / stepX) : size, stepY ? Math.floor((size - y) / stepY) : size);
    }
  }
  return total;
}

function problem092() {
  let counts = [1];
  for (let position = 0; position < 7; position += 1) {
    const nextCounts = Array(counts.length + 81).fill(0);
    for (let total = 0; total < counts.length; total += 1) {
      for (let digit = 0; digit < 10; digit += 1) nextCounts[total + digit * digit] += counts[total];
    }
    counts = nextCounts;
  }
  const cache = new Map([[0, 0], [1, 1], [89, 89]]);
  function ending(number) {
    if (!cache.has(number)) {
      const next = [...String(number)].reduce((sum, digit) => sum + Number(digit) ** 2, 0);
      cache.set(number, ending(next));
    }
    return cache.get(number);
  }
  return counts.reduce((total, count, sum) => total + (ending(sum) === 89 ? count : 0), 0);
}

function normalizeFraction(numerator, denominator) {
  if (denominator < 0) {
    numerator = -numerator;
    denominator = -denominator;
  }
  const divisor = gcd(Math.abs(numerator), denominator);
  return [numerator / divisor, denominator / divisor];
}

function arithmeticResults(values) {
  if (values.length === 1) return new Map([[values[0].join("/"), values[0]]]);
  const results = new Map();
  for (let leftIndex = 0; leftIndex < values.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < values.length; rightIndex += 1) {
      const [leftNumerator, leftDenominator] = values[leftIndex];
      const [rightNumerator, rightDenominator] = values[rightIndex];
      const remaining = values.filter((_, index) => index !== leftIndex && index !== rightIndex);
      const candidates = [
        normalizeFraction(leftNumerator * rightDenominator + rightNumerator * leftDenominator, leftDenominator * rightDenominator),
        normalizeFraction(leftNumerator * rightDenominator - rightNumerator * leftDenominator, leftDenominator * rightDenominator),
        normalizeFraction(rightNumerator * leftDenominator - leftNumerator * rightDenominator, leftDenominator * rightDenominator),
        normalizeFraction(leftNumerator * rightNumerator, leftDenominator * rightDenominator),
      ];
      if (rightNumerator !== 0) candidates.push(normalizeFraction(leftNumerator * rightDenominator, leftDenominator * rightNumerator));
      if (leftNumerator !== 0) candidates.push(normalizeFraction(rightNumerator * leftDenominator, rightDenominator * leftNumerator));
      for (const candidate of candidates) {
        for (const [key, value] of arithmeticResults(remaining.concat([candidate]))) results.set(key, value);
      }
    }
  }
  return results;
}

function problem093() {
  let bestDigits = [];
  let bestRun = 0;
  for (const digits of combinations([1, 2, 3, 4, 5, 6, 7, 8, 9], 4)) {
    const results = arithmeticResults(digits.map((digit) => [digit, 1]));
    const positiveIntegers = new Set([...results.values()].filter(([numerator, denominator]) => denominator === 1 && numerator > 0).map(([numerator]) => numerator));
    let run = 1;
    while (positiveIntegers.has(run)) run += 1;
    if (run - 1 > bestRun) {
      bestDigits = digits;
      bestRun = run - 1;
    }
  }
  return Number(bestDigits.join(""));
}

function problem094() {
  let total = 0;
  let x = 2;
  let y = 1;
  while (true) {
    [x, y] = [2 * x + 3 * y, x + 2 * y];
    const perimeters = [];
    if ((2 * x + 1) % 3 === 0) {
      const side = (2 * x + 1) / 3;
      perimeters.push(3 * side + 1);
    }
    if ((2 * x - 1) % 3 === 0) {
      const side = (2 * x - 1) / 3;
      perimeters.push(3 * side - 1);
    }
    const valid = perimeters.filter((perimeter) => perimeter > 4);
    if (valid.length && Math.min(...valid) > 1_000_000_000) return total;
    total += valid.filter((perimeter) => perimeter <= 1_000_000_000).reduce((sum, perimeter) => sum + perimeter, 0);
  }
}

function problem095() {
  const limit = 1_000_000;
  const sums = properDivisorSums(limit + 1);
  const processed = new Uint8Array(limit + 1);
  let bestChain = [];
  for (let start = 2; start <= limit; start += 1) {
    if (processed[start]) continue;
    const path = [];
    const positions = new Map();
    let value = start;
    while (value > 0 && value <= limit && !processed[value] && !positions.has(value)) {
      positions.set(value, path.length);
      path.push(value);
      value = sums[value];
    }
    if (positions.has(value)) {
      const cycle = path.slice(positions.get(value));
      if (cycle.length > bestChain.length) bestChain = cycle;
    }
    for (const item of path) processed[item] = 1;
  }
  return Math.min(...bestChain);
}

function solveSudoku(grid) {
  function search() {
    let choice = null;
    let choiceCandidates = null;
    for (let row = 0; row < 9; row += 1) {
      for (let column = 0; column < 9; column += 1) {
        if (grid[row][column] !== 0) continue;
        const used = new Set(grid[row]);
        for (let otherRow = 0; otherRow < 9; otherRow += 1) used.add(grid[otherRow][column]);
        const boxRow = Math.floor(row / 3) * 3;
        const boxColumn = Math.floor(column / 3) * 3;
        for (let boxRowOffset = 0; boxRowOffset < 3; boxRowOffset += 1) {
          for (let boxColumnOffset = 0; boxColumnOffset < 3; boxColumnOffset += 1) {
            used.add(grid[boxRow + boxRowOffset][boxColumn + boxColumnOffset]);
          }
        }
        const candidates = [];
        for (let value = 1; value <= 9; value += 1) if (!used.has(value)) candidates.push(value);
        if (candidates.length === 0) return false;
        if (choiceCandidates === null || candidates.length < choiceCandidates.length) {
          choice = [row, column];
          choiceCandidates = candidates;
        }
      }
    }
    if (choice === null) return true;
    const [row, column] = choice;
    for (const value of choiceCandidates) {
      grid[row][column] = value;
      if (search()) return true;
      grid[row][column] = 0;
    }
    return false;
  }
  if (!search()) throw new Error("Sudoku has no solution");
  return grid;
}

function problem096() {
  const lines = readData("0096_sudoku.txt").split("\n");
  let total = 0;
  for (let index = 0; index < lines.length; index += 10) {
    const grid = lines.slice(index + 1, index + 10).map((line) => [...line].map(Number));
    const solved = solveSudoku(grid);
    total += 100 * solved[0][0] + 10 * solved[0][1] + solved[0][2];
  }
  return total;
}

function problem097() {
  const modulus = 10n ** 10n;
  return (28_433n * modPow(2n, 7_830_457n, modulus) + 1n) % modulus;
}

function pattern(text) {
  const labels = new Map();
  return [...text].map((character) => {
    if (!labels.has(character)) labels.set(character, labels.size);
    return labels.get(character);
  }).join(",");
}

function problem098() {
  const groupsByLetters = new Map();
  for (const word of quotedWords("0098_words.txt")) {
    const key = [...word].sort().join("");
    if (!groupsByLetters.has(key)) groupsByLetters.set(key, []);
    groupsByLetters.get(key).push(word);
  }
  const groups = [...groupsByLetters.values()].filter((group) => group.length > 1);
  const lengths = new Set(groups.flat().map((word) => word.length));
  const squaresByLength = new Map();
  const squareSets = new Map();
  for (const length of lengths) {
    const lower = Math.floor(Math.sqrt(10 ** (length - 1) - 1)) + 1;
    const upper = Math.floor(Math.sqrt(10 ** length - 1));
    const squares = [];
    for (let number = lower; number <= upper; number += 1) squares.push(String(number * number));
    squaresByLength.set(length, squares);
    squareSets.set(length, new Set(squares));
  }
  let best = 0;
  for (const group of groups) {
    for (const [first, second] of permutations(group, 2)) {
      const wordPattern = pattern(first);
      for (const square of squaresByLength.get(first.length)) {
        if (pattern(square) !== wordPattern) continue;
        const mapping = new Map([...first].map((letter, index) => [letter, square[index]]));
        const candidate = [...second].map((letter) => mapping.get(letter)).join("");
        if (candidate[0] !== "0" && squareSets.get(first.length).has(candidate)) best = Math.max(best, Number(square), Number(candidate));
      }
    }
  }
  return best;
}

function problem099() {
  const pairs = readData("0099_base_exp.txt").split("\n").map((line) => line.split(",").map(Number));
  let bestIndex = 0;
  for (let index = 1; index < pairs.length; index += 1) {
    if (pairs[index][1] * Math.log(pairs[index][0]) > pairs[bestIndex][1] * Math.log(pairs[bestIndex][0])) bestIndex = index;
  }
  return bestIndex + 1;
}

function problem100() {
  let blue = 15;
  let total = 21;
  while (total <= 1_000_000_000_000) [blue, total] = [3 * blue + 2 * total - 2, 4 * blue + 3 * total - 3];
  return blue;
}

const SOLUTIONS = [
  null,
  problem001,
  problem002,
  problem003,
  problem004,
  problem005,
  problem006,
  problem007,
  problem008,
  problem009,
  problem010,
  problem011,
  problem012,
  problem013,
  problem014,
  problem015,
  problem016,
  problem017,
  problem018,
  problem019,
  problem020,
  problem021,
  problem022,
  problem023,
  problem024,
  problem025,
  problem026,
  problem027,
  problem028,
  problem029,
  problem030,
  problem031,
  problem032,
  problem033,
  problem034,
  problem035,
  problem036,
  problem037,
  problem038,
  problem039,
  problem040,
  problem041,
  problem042,
  problem043,
  problem044,
  problem045,
  problem046,
  problem047,
  problem048,
  problem049,
  problem050,
  problem051,
  problem052,
  problem053,
  problem054,
  problem055,
  problem056,
  problem057,
  problem058,
  problem059,
  problem060,
  problem061,
  problem062,
  problem063,
  problem064,
  problem065,
  problem066,
  problem067,
  problem068,
  problem069,
  problem070,
  problem071,
  problem072,
  problem073,
  problem074,
  problem075,
  problem076,
  problem077,
  problem078,
  problem079,
  problem080,
  problem081,
  problem082,
  problem083,
  problem084,
  problem085,
  problem086,
  problem087,
  problem088,
  problem089,
  problem090,
  problem091,
  problem092,
  problem093,
  problem094,
  problem095,
  problem096,
  problem097,
  problem098,
  problem099,
  problem100
];

function solve(number) {
  if (!Number.isInteger(number) || number < 1 || number > 100) throw new Error(`Problem number must be between 1 and 100: ${number}`);
  return SOLUTIONS[number]();
}

module.exports = { solve, SOLUTIONS };

if (require.main === module) {
  const number = Number(process.argv[2]);
  console.log(String(solve(number)));
}
