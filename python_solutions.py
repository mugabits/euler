#!/usr/bin/env python3

from array import array
from collections import Counter, defaultdict
from fractions import Fraction
from functools import lru_cache
from itertools import combinations, permutations, product as cartesian_product
from math import comb, factorial, gcd, isqrt, log, prod
from pathlib import Path
import calendar
import heapq


DATA = Path(__file__).resolve().parent / "data"


def primes_up_to(limit):
    sieve = bytearray(b"\x01") * limit
    if limit > 0:
        sieve[0] = 0
    if limit > 1:
        sieve[1] = 0
    for number in range(2, isqrt(limit - 1) + 1):
        if sieve[number]:
            start = number * number
            sieve[start:limit:number] = b"\x00" * (((limit - 1 - start) // number) + 1)
    return [number for number, prime in enumerate(sieve) if prime]


def is_prime(number):
    if number < 2:
        return False
    for prime in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        if number % prime == 0:
            return number == prime
    divisor = 41
    while divisor * divisor <= number:
        if number % divisor == 0:
            return False
        divisor += 2
    return True


def proper_divisor_sums(limit):
    sums = [0] * limit
    for divisor in range(1, limit // 2 + 1):
        for multiple in range(divisor * 2, limit, divisor):
            sums[multiple] += divisor
    return sums


def problem_001():
    return sum(number for number in range(1000) if number % 3 == 0 or number % 5 == 0)


def problem_002():
    total = 0
    previous, current = 1, 2
    while current <= 4_000_000:
        if current % 2 == 0:
            total += current
        previous, current = current, previous + current
    return total


def problem_003():
    remaining = 600_851_475_143
    factor = 2
    while factor * factor <= remaining:
        while remaining % factor == 0:
            remaining //= factor
        factor += 1 if factor == 2 else 2
    return remaining


def problem_004():
    largest = 0
    for left in range(999, 99, -1):
        if left * 999 <= largest:
            break
        for right in range(left, 99, -1):
            product = left * right
            if product <= largest:
                break
            if str(product) == str(product)[::-1]:
                largest = product
    return largest


def problem_005():
    result = 1
    for number in range(2, 21):
        result = result * number // gcd(result, number)
    return result


def problem_006():
    total = 100 * 101 // 2
    square_total = 100 * 101 * 201 // 6
    return total * total - square_total


def problem_007():
    return primes_up_to(200_000)[10_000]


def problem_008():
    digits = "".join((DATA / "0008_series.txt").read_text().split())
    return max(
        prod(map(int, digits[index:index + 13]))
        for index in range(len(digits) - 12)
    )


def problem_009():
    for a in range(1, 334):
        for b in range(a + 1, (1000 - a) // 2 + 1):
            c = 1000 - a - b
            if a * a + b * b == c * c:
                return a * b * c
    raise RuntimeError("Pythagorean triplet not found")


def problem_010():
    return sum(primes_up_to(2_000_000))


def problem_011():
    grid = [list(map(int, row.split())) for row in (DATA / "0011_grid.txt").read_text().splitlines()]
    rows, columns = len(grid), len(grid[0])
    directions = ((0, 1), (1, 0), (1, 1), (1, -1))
    best = 0
    for row in range(rows):
        for column in range(columns):
            for row_step, column_step in directions:
                end_row = row + 3 * row_step
                end_column = column + 3 * column_step
                if 0 <= end_row < rows and 0 <= end_column < columns:
                    product = 1
                    for offset in range(4):
                        product *= grid[row + offset * row_step][column + offset * column_step]
                    best = max(best, product)
    return best


def _divisor_count(number):
    count = 1
    divisor = 2
    while divisor * divisor <= number:
        exponent = 0
        while number % divisor == 0:
            number //= divisor
            exponent += 1
        count *= exponent + 1
        divisor += 1 if divisor == 2 else 2
    return count * (2 if number > 1 else 1)


def problem_012():
    index = 1
    triangle = 1
    while _divisor_count(triangle) <= 500:
        index += 1
        triangle += index
    return triangle


def problem_013():
    numbers = map(int, (DATA / "0013_numbers.txt").read_text().split())
    return int(str(sum(numbers))[:10])


def problem_014():
    lengths = {1: 1}
    best_start, best_length = 1, 1
    for start in range(2, 1_000_000):
        value = start
        path = []
        while value not in lengths:
            path.append(value)
            value = value // 2 if value % 2 == 0 else 3 * value + 1
        length = lengths[value]
        for value in reversed(path):
            length += 1
            lengths[value] = length
        if lengths[start] > best_length:
            best_start, best_length = start, lengths[start]
    return best_start


def problem_015():
    return comb(40, 20)


def problem_016():
    return sum(map(int, str(2 ** 1000)))


def problem_017():
    ones = [0, 3, 3, 5, 4, 4, 3, 5, 5, 4]
    teens = [3, 6, 6, 8, 8, 7, 7, 9, 8, 8]
    tens = [0, 0, 6, 6, 5, 5, 5, 7, 6, 6]

    def letter_count(number):
        if number == 1000:
            return len("onethousand")
        count = 0
        if number >= 100:
            count += ones[number // 100] + len("hundred")
            if number % 100:
                count += len("and")
            number %= 100
        if number >= 20:
            count += tens[number // 10] + ones[number % 10]
        elif number >= 10:
            count += teens[number - 10]
        else:
            count += ones[number]
        return count

    return sum(letter_count(number) for number in range(1, 1001))


def _maximum_triangle_path(path):
    rows = [list(map(int, row.split())) for row in path.read_text().splitlines()]
    totals = rows[-1]
    for row in reversed(rows[:-1]):
        totals = [value + max(totals[index], totals[index + 1]) for index, value in enumerate(row)]
    return totals[0]


def problem_018():
    return _maximum_triangle_path(DATA / "0018_triangle.txt")


def problem_019():
    return sum(
        calendar.weekday(year, month, 1) == calendar.SUNDAY
        for year in range(1901, 2001)
        for month in range(1, 13)
    )


def problem_020():
    return sum(map(int, str(factorial(100))))


def problem_021():
    divisor_sums = proper_divisor_sums(10_000)
    total = 0
    for number in range(2, 10_000):
        partner = divisor_sums[number]
        if partner != number and partner < len(divisor_sums) and divisor_sums[partner] == number:
            total += number
    return total


def _quoted_words(filename):
    return (DATA / filename).read_text().replace('"', "").strip().split(",")


def _word_value(word):
    return sum(ord(character) - ord("A") + 1 for character in word)


def problem_022():
    names = sorted(_quoted_words("0022_names.txt"))
    return sum(position * _word_value(name) for position, name in enumerate(names, 1))


def problem_023():
    limit = 28_123
    divisor_sums = proper_divisor_sums(limit + 1)
    abundant = [number for number in range(12, limit + 1) if divisor_sums[number] > number]
    expressible = bytearray(limit + 1)
    for index, left in enumerate(abundant):
        for right in abundant[index:]:
            total = left + right
            if total > limit:
                break
            expressible[total] = 1
    return sum(number for number in range(1, limit + 1) if not expressible[number])


def problem_024():
    remaining = list("0123456789")
    index = 999_999
    result = []
    for positions_left in range(9, -1, -1):
        block = factorial(positions_left)
        choice, index = divmod(index, block)
        result.append(remaining.pop(choice))
    return int("".join(result))


def problem_025():
    previous, current, index = 1, 1, 2
    while len(str(current)) < 1000:
        previous, current = current, previous + current
        index += 1
    return index


def problem_026():
    best_denominator, best_length = 0, 0
    for denominator in range(2, 1000):
        positions = {}
        remainder = 1 % denominator
        position = 0
        while remainder and remainder not in positions:
            positions[remainder] = position
            remainder = remainder * 10 % denominator
            position += 1
        cycle_length = 0 if remainder == 0 else position - positions[remainder]
        if cycle_length > best_length:
            best_denominator, best_length = denominator, cycle_length
    return best_denominator


def problem_027():
    primes_b = primes_up_to(1001)
    best_length = 0
    best_product = 0
    for a in range(-999, 1000):
        for b in primes_b:
            length = 0
            while is_prime(length * length + a * length + b):
                length += 1
            if length > best_length:
                best_length = length
                best_product = a * b
    return best_product


def problem_028():
    return 1 + sum(4 * side * side - 6 * (side - 1) for side in range(3, 1002, 2))


def problem_029():
    return len({base ** exponent for base in range(2, 101) for exponent in range(2, 101)})


def problem_030():
    powers = [digit ** 5 for digit in range(10)]
    return sum(number for number in range(2, 6 * powers[9] + 1) if number == sum(powers[int(d)] for d in str(number)))


def problem_031():
    ways = [0] * 201
    ways[0] = 1
    for coin in (1, 2, 5, 10, 20, 50, 100, 200):
        for total in range(coin, 201):
            ways[total] += ways[total - coin]
    return ways[200]


def problem_032():
    products = set()
    for left in range(2, 100):
        start = 123 if left < 10 else 12
        for right in range(start, 10_000 // left + 1):
            product = left * right
            text = f"{left}{right}{product}"
            if len(text) > 9:
                break
            if len(text) == 9 and set(text) == set("123456789"):
                products.add(product)
    return sum(products)


def problem_033():
    numerator_product = 1
    denominator_product = 1
    for numerator in range(10, 100):
        for denominator in range(numerator + 1, 100):
            numerator_digits = str(numerator)
            denominator_digits = str(denominator)
            for digit in set(numerator_digits) & set(denominator_digits) - {"0"}:
                reduced_numerator = numerator_digits.replace(digit, "", 1)
                reduced_denominator = denominator_digits.replace(digit, "", 1)
                if int(reduced_denominator) and numerator * int(reduced_denominator) == denominator * int(reduced_numerator):
                    numerator_product *= numerator
                    denominator_product *= denominator
    return denominator_product // gcd(numerator_product, denominator_product)


def problem_034():
    digit_factorials = [factorial(digit) for digit in range(10)]
    upper = 7 * digit_factorials[9]
    return sum(
        number for number in range(10, upper + 1)
        if number == sum(digit_factorials[int(digit)] for digit in str(number))
    )


def problem_035():
    primes = primes_up_to(1_000_000)
    prime_set = set(primes)
    count = 0
    for prime in primes:
        text = str(prime)
        if all(int(text[index:] + text[:index]) in prime_set for index in range(len(text))):
            count += 1
    return count


def problem_036():
    return sum(
        number for number in range(1, 1_000_000)
        if str(number) == str(number)[::-1] and bin(number)[2:] == bin(number)[:1:-1]
    )


def problem_037():
    total = 0
    found = 0
    number = 11
    while found < 11:
        text = str(number)
        if is_prime(number) and all(
            is_prime(int(text[index:])) and is_prime(int(text[:index]))
            for index in range(1, len(text))
        ):
            total += number
            found += 1
        number += 2
    return total


def problem_038():
    best = 0
    for number in range(1, 10_000):
        concatenated = ""
        multiplier = 1
        while len(concatenated) < 9:
            concatenated += str(number * multiplier)
            multiplier += 1
        if multiplier > 2 and len(concatenated) == 9 and set(concatenated) == set("123456789"):
            best = max(best, int(concatenated))
    return best


def problem_039():
    counts = [0] * 1001
    for a in range(1, 334):
        for b in range(a, (1000 - a) // 2 + 1):
            c_squared = a * a + b * b
            c = isqrt(c_squared)
            perimeter = a + b + c
            if c * c == c_squared and perimeter <= 1000:
                counts[perimeter] += 1
    return max(range(len(counts)), key=counts.__getitem__)


def problem_040():
    digits = "".join(map(str, range(1, 200_000)))
    product = 1
    for position in (1, 10, 100, 1000, 10_000, 100_000, 1_000_000):
        product *= int(digits[position - 1])
    return product


def problem_041():
    for length in range(7, 0, -1):
        for digits in permutations(range(length, 0, -1)):
            number = int("".join(map(str, digits)))
            if is_prime(number):
                return number
    raise RuntimeError("Pandigital prime not found")


def problem_042():
    values = [_word_value(word) for word in _quoted_words("0042_words.txt")]
    triangles = {number * (number + 1) // 2 for number in range(1, isqrt(2 * max(values)) + 2)}
    return sum(value in triangles for value in values)


def problem_043():
    divisors = (17, 13, 11, 7, 5, 3, 2)
    endings = [str(number).zfill(3) for number in range(17, 1000, 17) if len(set(str(number).zfill(3))) == 3]
    for divisor in divisors[1:]:
        next_endings = []
        for ending in endings:
            for digit in "0123456789":
                if digit not in ending and int(digit + ending[:2]) % divisor == 0:
                    next_endings.append(digit + ending)
        endings = next_endings
    total = 0
    for ending in endings:
        missing = (set("0123456789") - set(ending)).pop()
        if missing != "0":
            total += int(missing + ending)
    return total


def _is_pentagonal(number):
    root = isqrt(24 * number + 1)
    return root * root == 24 * number + 1 and (root + 1) % 6 == 0


def problem_044():
    pentagonal = []
    index = 1
    while True:
        current = index * (3 * index - 1) // 2
        for previous in reversed(pentagonal):
            difference = current - previous
            if _is_pentagonal(difference) and _is_pentagonal(current + previous):
                return difference
        pentagonal.append(current)
        index += 1


def problem_045():
    index = 144
    while True:
        hexagonal = index * (2 * index - 1)
        if _is_pentagonal(hexagonal):
            return hexagonal
        index += 1


def problem_046():
    primes = set(primes_up_to(100_000))
    composite = 9
    while True:
        if composite not in primes and not any(
            composite - 2 * square * square in primes
            for square in range(1, isqrt(composite // 2) + 1)
        ):
            return composite
        composite += 2


def problem_047():
    limit = 200_000
    factor_counts = bytearray(limit)
    for prime in range(2, limit):
        if factor_counts[prime] == 0:
            for multiple in range(prime, limit, prime):
                factor_counts[multiple] += 1
    consecutive = 0
    for number, count in enumerate(factor_counts):
        consecutive = consecutive + 1 if count == 4 else 0
        if consecutive == 4:
            return number - 3
    raise RuntimeError("Consecutive factors not found")


def problem_048():
    modulus = 10 ** 10
    return sum(pow(number, number, modulus) for number in range(1, 1001)) % modulus


def problem_049():
    primes = [prime for prime in primes_up_to(10_000) if prime >= 1000]
    groups = defaultdict(list)
    for prime in primes:
        groups["".join(sorted(str(prime)))].append(prime)
    for group in groups.values():
        members = set(group)
        for left, middle in combinations(group, 2):
            right = 2 * middle - left
            if right in members and left != 1487:
                return int(f"{left}{middle}{right}")
    raise RuntimeError("Prime permutation sequence not found")


def problem_050():
    limit = 1_000_000
    primes = primes_up_to(limit)
    prime_set = set(primes)
    prefix = [0]
    for prime in primes:
        prefix.append(prefix[-1] + prime)
    best_prime, best_length = 0, 0
    for start in range(len(primes)):
        for end in range(start + best_length + 1, len(prefix)):
            total = prefix[end] - prefix[start]
            if total >= limit:
                break
            if total in prime_set:
                best_prime, best_length = total, end - start
    return best_prime


def problem_051():
    prime_set = set(primes_up_to(1_000_000))
    for prime in sorted(prime_set):
        text = str(prime)
        for digit in set(text[:-1]):
            positions = [index for index, value in enumerate(text) if value == digit]
            for size in range(1, len(positions) + 1):
                for replaced in combinations(positions, size):
                    family = []
                    for replacement in "0123456789":
                        if replaced[0] == 0 and replacement == "0":
                            continue
                        candidate = list(text)
                        for index in replaced:
                            candidate[index] = replacement
                        number = int("".join(candidate))
                        if number in prime_set:
                            family.append(number)
                    if len(family) == 8 and prime == min(family):
                        return prime
    raise RuntimeError("Eight-prime family not found")


def problem_052():
    number = 1
    while True:
        signature = sorted(str(number))
        if all(sorted(str(multiplier * number)) == signature for multiplier in range(2, 7)):
            return number
        number += 1


def problem_053():
    return sum(comb(n, r) > 1_000_000 for n in range(1, 101) for r in range(n + 1))


def _poker_rank(hand):
    values = "--23456789TJQKA"
    ranks = sorted((values.index(card[0]) for card in hand), reverse=True)
    counts = Counter(ranks)
    groups = sorted(((count, rank) for rank, count in counts.items()), reverse=True)
    flush = len({card[1] for card in hand}) == 1
    unique = sorted(counts, reverse=True)
    if unique == [14, 5, 4, 3, 2]:
        unique = [5, 4, 3, 2, 1]
    straight = len(unique) == 5 and unique[0] - unique[-1] == 4
    if straight and flush:
        return 8, unique[0]
    if groups[0][0] == 4:
        return 7, groups
    if [group[0] for group in groups] == [3, 2]:
        return 6, groups
    if flush:
        return 5, ranks
    if straight:
        return 4, unique[0]
    if groups[0][0] == 3:
        return 3, groups
    if [group[0] for group in groups[:2]] == [2, 2]:
        return 2, groups
    if groups[0][0] == 2:
        return 1, groups
    return 0, ranks


def problem_054():
    wins = 0
    for line in (DATA / "0054_poker.txt").read_text().splitlines():
        cards = line.split()
        wins += _poker_rank(cards[:5]) > _poker_rank(cards[5:])
    return wins


def problem_055():
    def is_palindrome(number):
        return str(number) == str(number)[::-1]

    count = 0
    for number in range(1, 10_000):
        value = number
        for _ in range(50):
            value += int(str(value)[::-1])
            if is_palindrome(value):
                break
        else:
            count += 1
    return count


def problem_056():
    return max(sum(map(int, str(base ** exponent))) for base in range(1, 100) for exponent in range(1, 100))


def problem_057():
    numerator, denominator = 3, 2
    count = 0
    for _ in range(1000):
        count += len(str(numerator)) > len(str(denominator))
        numerator, denominator = numerator + 2 * denominator, numerator + denominator
    return count


def problem_058():
    prime_count = 0
    diagonal_count = 1
    side = 1
    while True:
        side += 2
        square = side * side
        step = side - 1
        prime_count += sum(is_prime(square - corner * step) for corner in range(1, 4))
        diagonal_count += 4
        if prime_count * 10 < diagonal_count:
            return side


def problem_059():
    cipher = list(map(int, (DATA / "0059_cipher.txt").read_text().strip().split(",")))
    best_score = float("-inf")
    best_plaintext = []
    common = set(" etaoinshrdluETAOINSHRDLU")
    for key in cartesian_product(range(ord("a"), ord("z") + 1), repeat=3):
        plaintext = [value ^ key[index % 3] for index, value in enumerate(cipher)]
        if any(value < 9 or 13 < value < 32 or value > 126 for value in plaintext):
            continue
        text = "".join(map(chr, plaintext))
        score = sum(character in common for character in text) + 4 * text.count(" the ") + 3 * text.count(" and ")
        if score > best_score:
            best_score = score
            best_plaintext = plaintext
    return sum(best_plaintext)


def problem_060():
    primes = [prime for prime in primes_up_to(10_000) if prime not in (2, 5)]

    @lru_cache(maxsize=None)
    def compatible(left, right):
        return is_prime(int(f"{left}{right}")) and is_prime(int(f"{right}{left}"))

    best = float("inf")

    def search(clique, candidates):
        nonlocal best
        if len(clique) == 5:
            best = min(best, sum(clique))
            return
        needed = 5 - len(clique)
        for index, prime in enumerate(candidates):
            if sum(clique) + prime * needed >= best:
                break
            next_candidates = [
                candidate for candidate in candidates[index + 1:]
                if compatible(prime, candidate)
            ]
            if len(next_candidates) >= needed - 1:
                search(clique + [prime], next_candidates)

    search([], primes)
    return int(best)


def problem_061():
    polygonals = {}
    formulas = {
        3: lambda n: n * (n + 1) // 2,
        4: lambda n: n * n,
        5: lambda n: n * (3 * n - 1) // 2,
        6: lambda n: n * (2 * n - 1),
        7: lambda n: n * (5 * n - 3) // 2,
        8: lambda n: n * (3 * n - 2),
    }
    for kind, formula in formulas.items():
        values = []
        index = 1
        while formula(index) < 10_000:
            value = formula(index)
            if value >= 1000 and value % 100 >= 10:
                values.append(value)
            index += 1
        polygonals[kind] = values

    def search(chain, kinds):
        if not kinds:
            return chain if chain[-1] % 100 == chain[0] // 100 else None
        suffix = chain[-1] % 100
        for kind in kinds:
            for value in polygonals[kind]:
                if value // 100 == suffix:
                    result = search(chain + [value], kinds - {kind})
                    if result:
                        return result
        return None

    for first in polygonals[8]:
        result = search([first], {3, 4, 5, 6, 7})
        if result:
            return sum(result)
    raise RuntimeError("Cyclic polygonal chain not found")


def problem_062():
    groups = defaultdict(list)
    digits = 1
    number = 1
    while True:
        cube = number ** 3
        if len(str(cube)) > digits:
            matches = [values for values in groups.values() if len(values) == 5]
            if matches:
                return min(values[0] for values in matches)
            groups.clear()
            digits += 1
        groups["".join(sorted(str(cube)))].append(cube)
        number += 1


def problem_063():
    count = 0
    exponent = 1
    while True:
        matches = sum(len(str(base ** exponent)) == exponent for base in range(1, 10))
        if matches == 0:
            return count
        count += matches
        exponent += 1


def _continued_fraction_period(number):
    root = isqrt(number)
    if root * root == number:
        return []
    m, denominator, a = 0, 1, root
    period = []
    while True:
        m = denominator * a - m
        denominator = (number - m * m) // denominator
        a = (root + m) // denominator
        period.append(a)
        if a == 2 * root:
            return period


def problem_064():
    return sum(len(_continued_fraction_period(number)) % 2 for number in range(2, 10_001))


def problem_065():
    terms = [2]
    for index in range(1, 100):
        terms.append(2 * ((index + 1) // 3) if index % 3 == 2 else 1)
    numerator, denominator = 1, 0
    for term in reversed(terms):
        numerator, denominator = term * numerator + denominator, numerator
    return sum(map(int, str(numerator)))


def problem_066():
    best_d, best_x = 0, 0
    for d in range(2, 1001):
        root = isqrt(d)
        if root * root == d:
            continue
        m, denominator, a = 0, 1, root
        numerator_previous, numerator = 1, a
        denominator_previous, denominator_value = 0, 1
        while numerator * numerator - d * denominator_value * denominator_value != 1:
            m = denominator * a - m
            denominator = (d - m * m) // denominator
            a = (root + m) // denominator
            numerator_previous, numerator = numerator, a * numerator + numerator_previous
            denominator_previous, denominator_value = denominator_value, a * denominator_value + denominator_previous
        if numerator > best_x:
            best_d, best_x = d, numerator
    return best_d


def problem_067():
    return _maximum_triangle_path(DATA / "0067_triangle.txt")


def problem_068():
    best = ""
    digits = set(range(1, 11))
    for inner in permutations(digits, 5):
        remaining = digits - set(inner)
        for first_outer in remaining:
            target = first_outer + inner[0] + inner[1]
            outer = [first_outer]
            available = remaining - {first_outer}
            valid = True
            for index in range(1, 5):
                required = target - inner[index] - inner[(index + 1) % 5]
                if required not in available:
                    valid = False
                    break
                outer.append(required)
                available.remove(required)
            if valid and first_outer == min(outer):
                text = "".join(
                    f"{outer[index]}{inner[index]}{inner[(index + 1) % 5]}"
                    for index in range(5)
                )
                if len(text) == 16:
                    best = max(best, text)
    return int(best)


def problem_069():
    product = 1
    for prime in primes_up_to(100):
        if product * prime > 1_000_000:
            return product
        product *= prime
    raise RuntimeError("Prime product bound not reached")


def problem_070():
    limit = 10_000_000
    phi = array("I", range(limit))
    for prime in range(2, limit):
        if phi[prime] == prime:
            for multiple in range(prime, limit, prime):
                phi[multiple] -= phi[multiple] // prime
    best_number = 0
    best_phi = 1
    for number in range(2, limit):
        value = phi[number]
        if sorted(str(number)) == sorted(str(value)) and (
            best_number == 0 or number * best_phi < best_number * value
        ):
            best_number, best_phi = number, value
    return best_number


def problem_071():
    best_numerator, best_denominator = 0, 1
    for denominator in range(2, 1_000_001):
        numerator = (3 * denominator - 1) // 7
        if gcd(numerator, denominator) == 1 and numerator * best_denominator > best_numerator * denominator:
            best_numerator, best_denominator = numerator, denominator
    return best_numerator


def problem_072():
    limit = 1_000_000
    phi = array("I", range(limit + 1))
    for prime in range(2, limit + 1):
        if phi[prime] == prime:
            for multiple in range(prime, limit + 1, prime):
                phi[multiple] -= phi[multiple] // prime
    return sum(phi[2:])


def problem_073():
    count = 0
    stack = [(1, 3, 1, 2)]
    while stack:
        left_numerator, left_denominator, right_numerator, right_denominator = stack.pop()
        middle_numerator = left_numerator + right_numerator
        middle_denominator = left_denominator + right_denominator
        if middle_denominator <= 12_000:
            count += 1
            stack.append((left_numerator, left_denominator, middle_numerator, middle_denominator))
            stack.append((middle_numerator, middle_denominator, right_numerator, right_denominator))
    return count


def problem_074():
    digit_factorials = [factorial(digit) for digit in range(10)]
    cache = {}

    def next_value(number):
        return sum(digit_factorials[int(digit)] for digit in str(number))

    def chain_length(start):
        path = []
        positions = {}
        value = start
        while value not in cache and value not in positions:
            positions[value] = len(path)
            path.append(value)
            value = next_value(value)
        if value in cache:
            length = cache[value]
            for item in reversed(path):
                length += 1
                cache[item] = length
        else:
            cycle_start = positions[value]
            cycle_length = len(path) - cycle_start
            for item in path[cycle_start:]:
                cache[item] = cycle_length
            length = cycle_length
            for item in reversed(path[:cycle_start]):
                length += 1
                cache[item] = length
        return cache[start]

    return sum(chain_length(number) == 60 for number in range(1, 1_000_000))


def problem_075():
    limit = 1_500_000
    counts = bytearray(limit + 1)
    m = 2
    while 2 * m * (m + 1) <= limit:
        for n in range(1, m):
            if (m - n) % 2 == 1 and gcd(m, n) == 1:
                primitive = 2 * m * (m + n)
                for perimeter in range(primitive, limit + 1, primitive):
                    if counts[perimeter] < 2:
                        counts[perimeter] += 1
        m += 1
    return counts.count(1)


def problem_076():
    ways = [0] * 101
    ways[0] = 1
    for part in range(1, 100):
        for total in range(part, 101):
            ways[total] += ways[total - part]
    return ways[100]


def problem_077():
    number = 2
    while True:
        ways = [0] * (number + 1)
        ways[0] = 1
        for prime in primes_up_to(number + 1):
            for total in range(prime, number + 1):
                ways[total] += ways[total - prime]
        if ways[number] > 5000:
            return number
        number += 1


def problem_078():
    modulus = 1_000_000
    partitions = [1]
    number = 1
    while True:
        total = 0
        k = 1
        while True:
            pentagonal_1 = k * (3 * k - 1) // 2
            if pentagonal_1 > number:
                break
            sign = 1 if k % 2 else -1
            total += sign * partitions[number - pentagonal_1]
            pentagonal_2 = k * (3 * k + 1) // 2
            if pentagonal_2 <= number:
                total += sign * partitions[number - pentagonal_2]
            k += 1
        partitions.append(total % modulus)
        if partitions[number] == 0:
            return number
        number += 1


def problem_079():
    attempts = [line.strip() for line in (DATA / "0079_keylog.txt").read_text().splitlines()]
    digits = set("".join(attempts))
    edges = {digit: set() for digit in digits}
    indegree = {digit: 0 for digit in digits}
    for attempt in attempts:
        for left, right in zip(attempt, attempt[1:]):
            if right not in edges[left]:
                edges[left].add(right)
                indegree[right] += 1
    available = sorted(digit for digit in digits if indegree[digit] == 0)
    result = []
    while available:
        digit = available.pop(0)
        result.append(digit)
        for follower in sorted(edges[digit]):
            indegree[follower] -= 1
            if indegree[follower] == 0:
                available.append(follower)
                available.sort()
    return int("".join(result))


def problem_080():
    total = 0
    scale = 10 ** 198
    for number in range(1, 101):
        if isqrt(number) ** 2 != number:
            total += sum(map(int, str(isqrt(number * scale))))
    return total


def _matrix(filename):
    return [list(map(int, row.split(","))) for row in (DATA / filename).read_text().splitlines()]


def problem_081():
    matrix = _matrix("0081_matrix.txt")
    for row in range(len(matrix)):
        for column in range(len(matrix[row])):
            if row == 0 and column == 0:
                continue
            above = matrix[row - 1][column] if row else float("inf")
            left = matrix[row][column - 1] if column else float("inf")
            matrix[row][column] += min(above, left)
    return matrix[-1][-1]


def problem_082():
    matrix = _matrix("0082_matrix.txt")
    size = len(matrix)
    costs = [matrix[row][0] for row in range(size)]
    for column in range(1, size):
        costs[0] += matrix[0][column]
        for row in range(1, size):
            costs[row] = matrix[row][column] + min(costs[row], costs[row - 1])
        for row in range(size - 2, -1, -1):
            costs[row] = min(costs[row], matrix[row][column] + costs[row + 1])
    return min(costs)


def problem_083():
    matrix = _matrix("0083_matrix.txt")
    size = len(matrix)
    distances = [[float("inf")] * size for _ in range(size)]
    distances[0][0] = matrix[0][0]
    queue = [(matrix[0][0], 0, 0)]
    while queue:
        distance, row, column = heapq.heappop(queue)
        if distance != distances[row][column]:
            continue
        if row == size - 1 and column == size - 1:
            return distance
        for next_row, next_column in ((row - 1, column), (row + 1, column), (row, column - 1), (row, column + 1)):
            if 0 <= next_row < size and 0 <= next_column < size:
                candidate = distance + matrix[next_row][next_column]
                if candidate < distances[next_row][next_column]:
                    distances[next_row][next_column] = candidate
                    heapq.heappush(queue, (candidate, next_row, next_column))
    raise RuntimeError("Matrix path not found")


def problem_084():
    community = {2, 17, 33}
    chance = {7, 22, 36}

    @lru_cache(maxsize=None)
    def resolve(position):
        if position == 30:
            return ((10, 1.0, True),)
        if position in community:
            return ((0, 1 / 16, False), (10, 1 / 16, True), (position, 14 / 16, False))
        if position in chance:
            next_railroad = next(value for value in (5, 15, 25, 35, 45) if value > position) % 40
            next_utility = next(value for value in (12, 28, 52) if value > position) % 40
            outcomes = [
                (0, 1 / 16, False), (10, 1 / 16, True), (11, 1 / 16, False),
                (24, 1 / 16, False), (39, 1 / 16, False), (5, 1 / 16, False),
                (next_railroad, 2 / 16, False), (next_utility, 1 / 16, False),
                (position, 6 / 16, False),
            ]
            for destination, probability, jailed in resolve((position - 3) % 40):
                outcomes.append((destination, probability / 16, jailed))
            return tuple(outcomes)
        return ((position, 1.0, False),)

    state = [0.0] * 120
    state[0] = 1.0
    for _ in range(250):
        next_state = [0.0] * 120
        for position in range(40):
            for doubles in range(3):
                probability = state[position * 3 + doubles]
                if probability == 0:
                    continue
                for first_die in range(1, 5):
                    for second_die in range(1, 5):
                        rolled_double = first_die == second_die
                        if rolled_double and doubles == 2:
                            next_state[10 * 3] += probability / 16
                            continue
                        next_doubles = doubles + 1 if rolled_double else 0
                        landing = (position + first_die + second_die) % 40
                        for destination, card_probability, jailed in resolve(landing):
                            destination_doubles = 0 if jailed else next_doubles
                            next_state[destination * 3 + destination_doubles] += probability * card_probability / 16
        state = next_state
    probabilities = [sum(state[position * 3:position * 3 + 3]) for position in range(40)]
    modal = sorted(range(40), key=lambda position: probabilities[position], reverse=True)[:3]
    return int("".join(f"{position:02d}" for position in modal))


def problem_085():
    target = 2_000_000
    best_area, best_difference = 0, target
    for width in range(1, 2000):
        width_rectangles = width * (width + 1) // 2
        for height in range(1, width + 1):
            rectangles = width_rectangles * height * (height + 1) // 2
            difference = abs(target - rectangles)
            if difference < best_difference:
                best_area, best_difference = width * height, difference
            if rectangles > target:
                break
        if width_rectangles > target and width > 100:
            break
    return best_area


def problem_086():
    count = 0
    maximum = 0
    while count <= 1_000_000:
        maximum += 1
        for side_sum in range(2, 2 * maximum + 1):
            distance_squared = maximum * maximum + side_sum * side_sum
            if isqrt(distance_squared) ** 2 == distance_squared:
                count += side_sum // 2 - max(1, side_sum - maximum) + 1
    return maximum


def problem_087():
    limit = 50_000_000
    primes = primes_up_to(isqrt(limit) + 1)
    squares = [prime ** 2 for prime in primes if prime ** 2 < limit]
    cubes = [prime ** 3 for prime in primes if prime ** 3 < limit]
    fourths = [prime ** 4 for prime in primes if prime ** 4 < limit]
    values = set()
    for square in squares:
        for cube in cubes:
            if square + cube >= limit:
                break
            for fourth in fourths:
                total = square + cube + fourth
                if total >= limit:
                    break
                values.add(total)
    return len(values)


def problem_088():
    maximum_k = 12_000
    minimum_products = [2 * maximum_k] * (maximum_k + 1)

    def search(product, total, factors, minimum_factor):
        k = product - total + factors
        if k <= maximum_k:
            minimum_products[k] = min(minimum_products[k], product)
        for factor in range(minimum_factor, 2 * maximum_k // product + 1):
            next_product = product * factor
            if next_product > 2 * maximum_k:
                break
            search(next_product, total + factor, factors + 1, factor)

    search(1, 0, 0, 2)
    return sum(set(minimum_products[2:]))


def _roman_value(numeral):
    values = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for index, symbol in enumerate(numeral):
        value = values[symbol]
        total += -value if index + 1 < len(numeral) and value < values[numeral[index + 1]] else value
    return total


def _minimal_roman(number):
    symbols = (
        (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"),
        (100, "C"), (90, "XC"), (50, "L"), (40, "XL"),
        (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
    )
    result = []
    for value, symbol in symbols:
        count, number = divmod(number, value)
        result.append(symbol * count)
    return "".join(result)


def problem_089():
    numerals = (DATA / "0089_roman.txt").read_text().splitlines()
    return sum(len(numeral) - len(_minimal_roman(_roman_value(numeral))) for numeral in numerals)


def problem_090():
    dice = list(combinations(range(10), 6))
    squares = ((0, 1), (0, 4), (0, 9), (1, 6), (2, 5), (3, 6), (4, 9), (6, 4), (8, 1))

    def contains(die, digit):
        return digit in die or (digit in (6, 9) and (6 in die or 9 in die))

    count = 0
    for index, first in enumerate(dice):
        for second in dice[index:]:
            if all(
                (contains(first, left) and contains(second, right))
                or (contains(first, right) and contains(second, left))
                for left, right in squares
            ):
                count += 1
    return count


def problem_091():
    size = 50
    total = size * size
    for x in range(size + 1):
        for y in range(size + 1):
            if x == 0 and y == 0:
                continue
            divisor = gcd(x, y)
            step_x, step_y = y // divisor, x // divisor
            total += min((size - x) // step_x if step_x else size, y // step_y if step_y else size)
            total += min(x // step_x if step_x else size, (size - y) // step_y if step_y else size)
    return total


def problem_092():
    counts = [1]
    for _ in range(7):
        next_counts = [0] * (len(counts) + 81)
        for total, count in enumerate(counts):
            for digit in range(10):
                next_counts[total + digit * digit] += count
        counts = next_counts

    @lru_cache(maxsize=None)
    def ending(number):
        if number in (0, 1, 89):
            return number
        return ending(sum(int(digit) ** 2 for digit in str(number)))

    return sum(count for total, count in enumerate(counts) if ending(total) == 89)


def _arithmetic_results(values):
    if len(values) == 1:
        return {values[0]}
    results = set()
    for left_index in range(len(values)):
        for right_index in range(left_index + 1, len(values)):
            left, right = values[left_index], values[right_index]
            remaining = [value for index, value in enumerate(values) if index not in (left_index, right_index)]
            candidates = {left + right, left - right, right - left, left * right}
            if right:
                candidates.add(left / right)
            if left:
                candidates.add(right / left)
            for candidate in candidates:
                results.update(_arithmetic_results(remaining + [candidate]))
    return results


def problem_093():
    best_digits, best_run = (), 0
    for digits in combinations(range(1, 10), 4):
        results = _arithmetic_results([Fraction(digit) for digit in digits])
        positive_integers = {int(value) for value in results if value.denominator == 1 and value > 0}
        run = 1
        while run in positive_integers:
            run += 1
        if run - 1 > best_run:
            best_digits, best_run = digits, run - 1
    return int("".join(map(str, best_digits)))


def problem_094():
    total = 0
    x, y = 2, 1
    while True:
        x, y = 2 * x + 3 * y, x + 2 * y
        perimeters = []
        if (2 * x + 1) % 3 == 0:
            side = (2 * x + 1) // 3
            perimeters.append(3 * side + 1)
        if (2 * x - 1) % 3 == 0:
            side = (2 * x - 1) // 3
            perimeters.append(3 * side - 1)
        valid = [perimeter for perimeter in perimeters if perimeter > 4]
        if valid and min(valid) > 1_000_000_000:
            return total
        total += sum(perimeter for perimeter in valid if perimeter <= 1_000_000_000)


def problem_095():
    limit = 1_000_000
    divisor_sums = proper_divisor_sums(limit + 1)
    processed = bytearray(limit + 1)
    best_chain = []
    for start in range(2, limit + 1):
        if processed[start]:
            continue
        path = []
        positions = {}
        value = start
        while 0 < value <= limit and not processed[value] and value not in positions:
            positions[value] = len(path)
            path.append(value)
            value = divisor_sums[value]
        if value in positions:
            cycle = path[positions[value]:]
            if len(cycle) > len(best_chain):
                best_chain = cycle
        for value in path:
            processed[value] = 1
    return min(best_chain)


def _solve_sudoku(grid):
    rows = [set(range(1, 10)) - set(row) for row in grid]
    columns = [set(range(1, 10)) - {grid[row][column] for row in range(9)} for column in range(9)]
    boxes = [set(range(1, 10)) for _ in range(9)]
    for row in range(9):
        for column in range(9):
            boxes[(row // 3) * 3 + column // 3].discard(grid[row][column])

    def search():
        choice = None
        candidates = None
        for row in range(9):
            for column in range(9):
                if grid[row][column] == 0:
                    available = rows[row] & columns[column] & boxes[(row // 3) * 3 + column // 3]
                    if not available:
                        return False
                    if candidates is None or len(available) < len(candidates):
                        choice, candidates = (row, column), available
        if choice is None:
            return True
        row, column = choice
        box = (row // 3) * 3 + column // 3
        for value in list(candidates):
            grid[row][column] = value
            rows[row].remove(value)
            columns[column].remove(value)
            boxes[box].remove(value)
            if search():
                return True
            boxes[box].add(value)
            columns[column].add(value)
            rows[row].add(value)
            grid[row][column] = 0
        return False

    if not search():
        raise RuntimeError("Sudoku has no solution")
    return grid


def problem_096():
    lines = (DATA / "0096_sudoku.txt").read_text().splitlines()
    total = 0
    for index in range(0, len(lines), 10):
        grid = [list(map(int, line)) for line in lines[index + 1:index + 10]]
        solved = _solve_sudoku(grid)
        total += 100 * solved[0][0] + 10 * solved[0][1] + solved[0][2]
    return total


def problem_097():
    modulus = 10 ** 10
    return (28_433 * pow(2, 7_830_457, modulus) + 1) % modulus


def _pattern(text):
    labels = {}
    return tuple(labels.setdefault(character, len(labels)) for character in text)


def problem_098():
    words = _quoted_words("0098_words.txt")
    groups = defaultdict(list)
    for word in words:
        groups["".join(sorted(word))].append(word)
    groups = [group for group in groups.values() if len(group) > 1]
    lengths = {len(word) for group in groups for word in group}
    squares_by_length = {}
    square_sets = {}
    for length in lengths:
        lower = isqrt(10 ** (length - 1) - 1) + 1
        upper = isqrt(10 ** length - 1)
        squares = [str(number * number) for number in range(lower, upper + 1)]
        squares_by_length[length] = squares
        square_sets[length] = set(squares)
    best = 0
    for group in groups:
        for first, second in permutations(group, 2):
            word_pattern = _pattern(first)
            for square in squares_by_length[len(first)]:
                if _pattern(square) != word_pattern:
                    continue
                mapping = dict(zip(first, square))
                candidate = "".join(mapping[letter] for letter in second)
                if candidate[0] != "0" and candidate in square_sets[len(first)]:
                    best = max(best, int(square), int(candidate))
    return best


def problem_099():
    pairs = [tuple(map(int, line.split(","))) for line in (DATA / "0099_base_exp.txt").read_text().splitlines()]
    return max(range(len(pairs)), key=lambda index: pairs[index][1] * log(pairs[index][0])) + 1


def problem_100():
    blue, total = 15, 21
    while total <= 1_000_000_000_000:
        blue, total = 3 * blue + 2 * total - 2, 4 * blue + 3 * total - 3
    return blue


SOLUTIONS = {number: globals()[f"problem_{number:03d}"] for number in range(1, 101)}


def solve(number):
    try:
        return SOLUTIONS[number]()
    except KeyError as error:
        raise ValueError(f"Problem number must be between 1 and 100: {number}") from error


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Run a Project Euler solution")
    parser.add_argument("problem", type=int, choices=range(1, 101))
    arguments = parser.parse_args()
    print(solve(arguments.problem))
