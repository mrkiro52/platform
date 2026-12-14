// Пул из 100 задач для тренажёра «Сложность алгоритмов».
// Во многих задачах код сочетает несколько фаз, константные циклы и младшие члены:
// чтобы выбрать правильный ответ, нужно применить правила сокращения O-нотации
// (отбрасывание констант, константных множителей и младших слагаемых).

export const COMPLEXITY_OPTIONS = [
  'O(1)',
  'O(log n)',
  'O(n)',
  'O(n log n)',
  'O(n^2)',
  'O(n^3)',
  'O(2^n)',
  'O(n!)',
]

export const ALGORITHM_POOL = [
  // ════════════════════════════════════════════════════════════════════════
  // O(1) — 12 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'const-array-access',
    title: 'Доступ по индексу и 3 проверки',
    code: `def get_middle_sum(arr):
    a = arr[0]
    b = arr[-1]
    c = arr[len(arr) // 2]
    return a + b + c`,
    answer: 'O(1)',
    why: 'Фиксированное число обращений по индексу и арифметика: O(4) → O(1).',
  },
  {
    id: 'const-hash-lookup',
    title: 'Проверка в set и dict',
    code: `def check_user(active_set: set, roles: dict, uid):
    in_set = uid in active_set
    role = roles.get(uid, "guest")
    return in_set, role`,
    answer: 'O(1)',
    why: 'Поиск в множестве и словаре в среднем O(1) + O(1) → O(1).',
  },
  {
    id: 'const-fixed-loop-1000',
    title: 'Цикл с фиксированной границей 1000',
    code: `def warmup(n):
    total = 0
    for i in range(1000):
        total += i * 2
    return total + n`,
    answer: 'O(1)',
    why: 'Количество итераций не зависит от n (ровно 1000 шагов): O(1000 + 1) → O(1).',
  },
  {
    id: 'const-math-formula',
    title: 'Сумма прогрессии по формуле Гаусса',
    code: `def sum_to_n(n):
    part1 = n * (n + 1) // 2
    part2 = (n % 7) + 42
    return part1 + part2`,
    answer: 'O(1)',
    why: 'Нет циклов и рекурсии — только константное число арифметических операций: O(1).',
  },
  {
    id: 'const-min-bounded-loop',
    title: 'Цикл не длиннее 5 итераций',
    code: `def first_five_sum(arr):
    limit = min(5, len(arr))
    s = 0
    for i in range(limit):
        s += arr[i]
    return s`,
    answer: 'O(1)',
    why: 'Цикл делает максимум 5 итераций при любом размере arr: O(5) → O(1).',
  },
  {
    id: 'const-deque-ops',
    title: 'Операции с краями deque',
    code: `from collections import deque

def rotate_ends(dq: deque, val):
    dq.appendleft(val)
    dq.append(val)
    x = dq.popleft()
    y = dq.pop()
    return x + y`,
    answer: 'O(1)',
    why: 'Добавление и удаление с обоих концов deque работают за O(1): 4 × O(1) → O(1).',
  },
  {
    id: 'const-nested-fixed',
    title: 'Вложенный цикл с константными границами',
    code: `def grid_8x8(offset):
    res = 0
    for r in range(8):
        for c in range(8):
            res += (r + c + offset)
    return res`,
    answer: 'O(1)',
    why: 'Оба цикла ограничены константой 8: 8 × 8 = 64 операции → O(1).',
  },
  {
    id: 'const-bit-tricks',
    title: 'Битовые проверки чётности и степени двойки',
    code: `def bit_info(n):
    is_even = (n & 1) == 0
    is_pow2 = n > 0 and (n & (n - 1)) == 0
    shifted = n >> 2
    return is_even, is_pow2, shifted`,
    answer: 'O(1)',
    why: 'Несколько битовых операций без циклов: O(3) → O(1).',
  },
  {
    id: 'const-fixed-slice',
    title: 'Срез фиксированной длины 3',
    code: `def top_three_avg(arr):
    head = arr[:3]
    return (head[0] + head[1] + head[2]) / 3`,
    answer: 'O(1)',
    why: 'Срез arr[:3] копирует не более 3 элементов, размер не растёт с n: O(3) → O(1).',
  },
  {
    id: 'const-swap-and-check',
    title: 'Обмен элементов и проверка условия',
    code: `def swap_if_needed(arr, i, j):
    if arr[i] > arr[j]:
        arr[i], arr[j] = arr[j], arr[i]
        return True
    return False`,
    answer: 'O(1)',
    why: 'Сравнение и обмен двух элементов по индексам: O(1).',
  },
  {
    id: 'const-step-div-zero-guard',
    title: 'Матрица 10×10 и подсчёт',
    code: `def fixed_table(val):
    cnt = 0
    for i in range(10):
        for j in range(10):
            if i == j:
                cnt += val
    return cnt`,
    answer: 'O(1)',
    why: 'Всегда выполняется ровно 100 шагов независимо от входа: O(100) → O(1).',
  },
  {
    id: 'const-stack-peek-push',
    title: 'Стек: 3 операции с вершиной',
    code: `def stack_step(st, x):
    if st and st[-1] == x:
        st.pop()
    else:
        st.append(x)
    return len(st)`,
    answer: 'O(1)',
    why: 'Проверка вершины, push/pop в конец списка и len() выполняются за O(1).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // O(log n) — 12 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'log-binary-search',
    title: 'Бинарный поиск + постобработка',
    code: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    steps = 0
    while lo <= hi:
        steps += 1
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid, steps
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1, steps`,
    answer: 'O(log n)',
    why: 'На каждом шаге диапазон поиска делится пополам: O(log n + 2) → O(log n).',
  },
  {
    id: 'log-two-binary-searches',
    title: 'Два последовательных бинарных поиска',
    code: `import bisect

def count_in_range(sorted_arr, lo_val, hi_val):
    left = bisect.bisect_left(sorted_arr, lo_val)
    right = bisect.bisect_right(sorted_arr, hi_val)
    return right - left`,
    answer: 'O(log n)',
    why: 'Два бинарных поиска подряд и вычитание: O(2 log n + 1) → O(log n).',
  },
  {
    id: 'log-halving-warmup',
    title: 'Разогрев 50 шагов + деление на 2',
    code: `def halve_count(n):
    ops = 0
    for _ in range(50):
        ops += 1
    while n > 1:
        n //= 2
        ops += 1
    return ops`,
    answer: 'O(log n)',
    why: '50 шагов — константа, цикл while делит n на 2: O(50 + log n) → O(log n).',
  },
  {
    id: 'log-fast-pow',
    title: 'Быстрое возведение в степень',
    code: `def fast_pow(base, exp, mod):
    res = 1
    base %= mod
    while exp > 0:
        if exp & 1:
            res = (res * base) % mod
        base = (base * base) % mod
        exp >>= 1
    return res`,
    answer: 'O(log n)',
    why: 'Показатель exp сдвигается вправо (делится на 2) на каждом шаге: O(log exp).',
  },
  {
    id: 'log-int-sqrt',
    title: 'Целочисленный корень бинарным поиском',
    code: `def int_sqrt(n):
    lo, hi = 0, n
    ans = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= n:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`,
    answer: 'O(log n)',
    why: 'Интервал [0, n] сужается вдвое на каждой итерации: O(log n).',
  },
  {
    id: 'log-powers-of-3',
    title: 'Умножение шага на 3 до n',
    code: `def count_triples(n):
    x = 1
    cnt = 0
    while x < n:
        x *= 3
        cnt += 1
    return cnt + 10`,
    answer: 'O(log n)',
    why: 'Число шагов log₃(n) отличается от log₂(n) на константный множитель: O(log n).',
  },
  {
    id: 'log-peak-element',
    title: 'Поиск пика в массиве',
    code: `def find_peak(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
    answer: 'O(log n)',
    why: 'Классический бинарный поиск по производной: O(log n).',
  },
  {
    id: 'log-gcd-euclid',
    title: 'Алгоритм Евклида (НОД) + проверка',
    code: `def gcd(a, b):
    if a == b:
        return a
    while b:
        a, b = b, a % b
    return a`,
    answer: 'O(log n)',
    why: 'Остаток уменьшается не реже чем вдвое каждые 2 шага: O(log min(a, b)).',
  },
  {
    id: 'log-rotated-search',
    title: 'Поиск в сдвинутом отсортированном массиве',
    code: `def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
    answer: 'O(log n)',
    why: 'На каждом шаге отбрасывается половина массива: O(log n).',
  },
  {
    id: 'log-binary-digits',
    title: 'Подсчёт единичных бит числа',
    code: `def count_bits(n):
    bits = 0
    for _ in range(5):
        bits += 0
    while n > 0:
        bits += n & 1
        n >>= 1
    return bits`,
    answer: 'O(log n)',
    why: 'Число сдвигается на 1 бит вправо до 0 — всего ⌊log₂(n)⌋ + 1 шагов: O(5 + log n) → O(log n).',
  },
  {
    id: 'log-exponential-search',
    title: 'Экспоненциальный поиск границы',
    code: `def exp_bound(arr, target):
    if arr[0] == target:
        return 0
    bound = 1
    while bound < len(arr) and arr[bound] < target:
        bound *= 2
    lo, hi = bound // 2, min(bound, len(arr) - 1)
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    answer: 'O(log n)',
    why: 'Удвоение границы и бинарный поиск дают O(log n + log n) → O(log n).',
  },
  {
    id: 'log-bisect-three-calls',
    title: 'Три бинарных поиска и пара проверок',
    code: `import bisect

def check_bounds(arr, x):
    i = bisect.bisect_left(arr, x)
    j = bisect.bisect_left(arr, x + 10)
    k = bisect.bisect_right(arr, x + 20)
    return i + j + k + 7`,
    answer: 'O(log n)',
    why: 'Три вызова bisect подряд: O(3 log n + 1) → O(log n).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // O(n) — 20 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'lin-three-passes',
    title: 'Три прохода: минимум, максимум, сумма',
    code: `def stats(arr):
    lo = min(arr)
    hi = max(arr)
    total = sum(arr)
    return lo, hi, total, hi - lo`,
    answer: 'O(n)',
    why: 'Три последовательных линейных прохода + константа: O(3n + 1) → O(n).',
  },
  {
    id: 'lin-plus-log',
    title: 'Линейный проход + бинарный поиск',
    code: `import bisect

def find_after_filter(arr, target):
    positives = [x for x in arr if x > 0]
    idx = bisect.bisect_left(positives, target)
    return idx`,
    answer: 'O(n)',
    why: 'Фильтрация O(n) + бинарный поиск O(log n) → O(n + log n) → O(n).',
  },
  {
    id: 'lin-plus-const-loop',
    title: 'Константный цикл 1000 + линейный цикл',
    code: `def process(arr):
    bias = 0
    for k in range(1000):
        bias += k
    res = []
    for x in arr:
        res.append(x + bias)
    return res`,
    answer: 'O(n)',
    why: 'O(1000 + n) — константное слагаемое 1000 отбрасывается → O(n).',
  },
  {
    id: 'lin-outer-n-inner-10',
    title: 'Внешний цикл n, внутренний цикл до 10',
    code: `def repeat_10(arr):
    total = 0
    for x in arr:
        for d in range(10):
            total += x + d
    return total + 3`,
    answer: 'O(n)',
    why: 'Внутренний цикл фиксирован (10 шагов): O(10n + 1) → O(n).',
  },
  {
    id: 'lin-half-array',
    title: 'Проход по половине массива и сдвиг',
    code: `def half_sum(arr):
    s = 0
    for i in range(len(arr) // 2):
        s += arr[i] * 2
    return s + arr[0] + arr[-1]`,
    answer: 'O(n)',
    why: 'O(n / 2 + 2) — константный множитель 1/2 и +2 отбрасываются → O(n).',
  },
  {
    id: 'lin-two-pointers',
    title: 'Два указателя навстречу друг другу',
    code: `def two_sum_sorted(arr, target):
    l, r = 0, len(arr) - 1
    while l < r:
        cur = arr[l] + arr[r]
        if cur == target:
            return l, r
        if cur < target:
            l += 1
        else:
            r -= 1
    return None`,
    answer: 'O(n)',
    why: 'На каждом шаге указатели сближаются минимум на 1: O(n).',
  },
  {
    id: 'lin-sliding-window',
    title: 'Скользящее окно: сумма длины k + максимум',
    code: `def max_window_sum(arr, k):
    cur = sum(arr[:k])
    best = cur
    for i in range(k, len(arr)):
        cur += arr[i] - arr[i - k]
        if cur > best:
            best = cur
    return best`,
    answer: 'O(n)',
    why: 'Первое окно O(k) + остаток O(n - k) дают ровно O(n).',
  },
  {
    id: 'lin-monotonic-two-ptr',
    title: 'Несбрасываемый внутренний указатель while',
    code: `def longest_subarray_sum_le(arr, limit):
    l = 0
    cur = 0
    best = 0
    for r in range(len(arr)):
        cur += arr[r]
        while cur > limit:
            cur -= arr[l]
            l += 1
        best = max(best, r - l + 1)
    return best`,
    answer: 'O(n)',
    why: 'Указатель l только растёт от 0 до n — суммарно while сделает ≤ n шагов: O(n + n) → O(n).',
  },
  {
    id: 'lin-monotonic-stack',
    title: 'Монотонный стек (следующий больший элемент)',
    code: `def next_greater(nums):
    ans = [-1] * len(nums)
    st = []
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            ans[st.pop()] = x
        st.append(i)
    return ans`,
    answer: 'O(n)',
    why: 'Каждый индекс попадает в стек 1 раз и вынимается максимум 1 раз: O(2n) → O(n).',
  },
  {
    id: 'lin-geometric-halving',
    title: 'Сумма шагов n + n/2 + n/4 + ...',
    code: `def halving_passes(n):
    total = 0
    size = n
    while size > 0:
        for i in range(size):
            total += i
        size //= 2
    return total`,
    answer: 'O(n)',
    why: 'Геометрическая прогрессия n + n/2 + n/4 + ... < 2n → O(2n) → O(n).',
  },
  {
    id: 'lin-kadane',
    title: 'Алгоритм Кадане (максимальный подмассив)',
    code: `def max_subarray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best + 0`,
    answer: 'O(n)',
    why: 'Срез nums[1:] O(n) + один цикл O(n) → O(2n) → O(n).',
  },
  {
    id: 'lin-counter-and-pass',
    title: 'Подсчёт частот Counter и поиск первого уникального',
    code: `from collections import Counter

def first_unique(s):
    freq = Counter(s)
    for i, ch in enumerate(s):
        if freq[ch] == 1:
            return i
    return -1`,
    answer: 'O(n)',
    why: 'Counter(s) за O(n) + второй проход по строке O(n) → O(2n) → O(n).',
  },
  {
    id: 'lin-heapify-only',
    title: 'Построение кучи heapq.heapify',
    code: `import heapq

def build_min_heap(arr):
    copy = arr[:]
    heapq.heapify(copy)
    return copy[0] if copy else None`,
    answer: 'O(n)',
    why: 'Копирование O(n) + heapify (алгоритм Флойда) за O(n) + O(1) → O(2n + 1) → O(n).',
  },
  {
    id: 'lin-prefix-plus-queries',
    title: 'Префиксные суммы и 5 константных запросов',
    code: `def five_range_sums(arr):
    pref = [0]
    for x in arr:
        pref.append(pref[-1] + x)
    total = 0
    for k in range(5):
        total += pref[-1] - pref[min(k, len(arr))]
    return total`,
    answer: 'O(n)',
    why: 'Построение префиксов O(n) + 5 запросов за O(1) → O(n + 5) → O(n).',
  },
  {
    id: 'lin-two-arrays-seq',
    title: 'Два последовательных цикла по массиву длины n',
    code: `def normalize(arr):
    m = max(arr)
    out = []
    for x in arr:
        out.append(x / m)
    return out[::-1]`,
    answer: 'O(n)',
    why: 'Поиск максимума O(n) + сборка O(n) + разворот O(n) → O(3n) → O(n).',
  },
  {
    id: 'lin-two-sum-dict',
    title: 'Two Sum через хэш-таблицу',
    code: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return seen[need], i
        seen[x] = i
    return None`,
    answer: 'O(n)',
    why: 'Один проход по nums, поиск и вставка в dict в среднем O(1) → O(n).',
  },
  {
    id: 'lin-fixed-alphabet-26',
    title: 'Частотный массив фиксированного алфавита 26',
    code: `def is_anagram_lower(a, b):
    if len(a) != len(b):
        return False
    cnt = [0] * 26
    for ch in a:
        cnt[ord(ch) - 97] += 1
    for ch in b:
        cnt[ord(ch) - 97] -= 1
    return all(v == 0 for v in cnt)`,
    answer: 'O(n)',
    why: 'Два прохода по строкам O(2n) + проверка 26 ячеек O(26) → O(2n + 26) → O(n).',
  },
  {
    id: 'lin-partition-lomuto',
    title: 'Однократное разбиение (partition) массива',
    code: `def partition(arr, pivot):
    less, eq, greater = [], [], []
    for x in arr:
        if x < pivot:
            less.append(x)
        elif x == pivot:
            eq.append(x)
        else:
            greater.append(x)
    return less + eq + greater`,
    answer: 'O(n)',
    why: 'Один цикл O(n) + конкатенация списков суммарной длины n O(n) → O(2n) → O(n).',
  },
  {
    id: 'lin-merge-two-sorted',
    title: 'Слияние двух отсортированных списков длины n',
    code: `def merge_lists(a, b):
    i = j = 0
    res = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            res.append(a[i]); i += 1
        else:
            res.append(b[j]); j += 1
    res.extend(a[i:])
    res.extend(b[j:])
    return res`,
    answer: 'O(n)',
    why: 'Каждый элемент обоих списков добавляется в res ровно один раз: O(2n) → O(n).',
  },
  {
    id: 'lin-min-steps-20',
    title: 'Проход по списку с 20 проверками на каждом шаге',
    code: `def count_special(arr):
    ans = 0
    for x in arr:
        ok = True
        for d in range(2, 22):
            if x % d == 0:
                ok = False
        if ok:
            ans += 1
    return ans`,
    answer: 'O(n)',
    why: 'Внутренний цикл всегда делает 20 шагов: O(20n) → O(n).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // O(n log n) — 16 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'nlogn-sort-plus-linear',
    title: 'Сортировка + линейный проход и проверка',
    code: `def has_close_pair(arr, diff):
    s = sorted(arr)
    for i in range(1, len(s)):
        if s[i] - s[i - 1] <= diff:
            return True
    return False`,
    answer: 'O(n log n)',
    why: 'Сортировка O(n log n) + линейный проход O(n) → O(n log n + n) → O(n log n).',
  },
  {
    id: 'nlogn-merge-sort',
    title: 'Сортировка слиянием (Merge Sort)',
    code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    res, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    return res + left[i:] + right[j:]`,
    answer: 'O(n log n)',
    why: 'Рекурсивное деление пополам на log n уровней, на каждом уровне слияние O(n): O(n log n).',
  },
  {
    id: 'nlogn-quicksort-avg',
    title: 'Быстрая сортировка (средний случай)',
    code: `def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    mid = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + mid + quicksort(right)`,
    answer: 'O(n log n)',
    why: 'В среднем глубина рекурсии log n и O(n) на каждом уровне → O(n log n).',
  },
  {
    id: 'nlogn-heap-sort',
    title: 'Пирамидальная сортировка (Heap Sort)',
    code: `import heapq

def heap_sort(arr):
    heapq.heapify(arr)
    return [heapq.heappop(arr) for _ in range(len(arr))]`,
    answer: 'O(n log n)',
    why: 'heapify за O(n) + n извлечений по O(log n) → O(n + n log n) → O(n log n).',
  },
  {
    id: 'nlogn-n-binary-searches',
    title: 'Цикл n с бинарным поиском внутри',
    code: `import bisect

def count_matches(a, sorted_b):
    matches = 0
    for x in a:
        idx = bisect.bisect_left(sorted_b, x)
        if idx < len(sorted_b) and sorted_b[idx] == x:
            matches += 1
    return matches + len(a)`,
    answer: 'O(n log n)',
    why: 'n бинарных поисков по O(log n) + O(1) → O(n log n + 1) → O(n log n).',
  },
  {
    id: 'nlogn-harmonic-sieve',
    title: 'Гармонический цикл n/1 + n/2 + ... + n/n',
    code: `def count_divisors_all(n):
    divs = [0] * (n + 1)
    for i in range(1, n + 1):
        for j in range(i, n + 1, i):
            divs[j] += 1
    return sum(divs)`,
    answer: 'O(n log n)',
    why: 'Сумма n(1 + 1/2 + 1/3 + ... + 1/n) ≈ n ln n + подсчёт sum O(n) → O(n log n).',
  },
  {
    id: 'nlogn-outer-n-inner-doubling',
    title: 'Внешний цикл n + внутренний с шагом *= 2',
    code: `def n_times_log(arr):
    n = len(arr)
    ans = 0
    for i in range(n):
        step = 1
        while step < n:
            ans += arr[i] + step
            step *= 2
    return ans`,
    answer: 'O(n log n)',
    why: 'n итераций внешнего цикла, в каждой log₂(n) шагов: O(n log n).',
  },
  {
    id: 'nlogn-outer-log-inner-n',
    title: 'Внешний цикл делится на 2, внутренний на n',
    code: `def log_times_n(arr):
    n = len(arr)
    total = 0
    k = n
    while k > 1:
        for x in arr:
            total += x
        k //= 2
    return total`,
    answer: 'O(n log n)',
    why: 'Внешний цикл выполняется log₂(n) раз, внутренний — n раз: O(n log n).',
  },
  {
    id: 'nlogn-merge-intervals',
    title: 'Слияние пересекающихся интервалов',
    code: `def merge_intervals(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
    answer: 'O(n log n)',
    why: 'Сортировка интервалов O(n log n) + слияние за один проход O(n) → O(n log n + n) → O(n log n).',
  },
  {
    id: 'nlogn-sort-two-pointers',
    title: 'Сортировка + два указателя',
    code: `def count_pairs_with_sum(arr, target):
    s = sorted(arr)
    l, r = 0, len(s) - 1
    cnt = 0
    while l < r:
        if s[l] + s[r] <= target:
            cnt += r - l
            l += 1
        else:
            r -= 1
    return cnt`,
    answer: 'O(n log n)',
    why: 'Сортировка O(n log n) поглощает линейную фазу двух указателей O(n) → O(n log n).',
  },
  {
    id: 'nlogn-push-pop-heap',
    title: 'Поочерёдный push и pop в куче + сумма',
    code: `import heapq

def sort_via_heap(nums):
    h = []
    for x in nums:
        heapq.heappush(h, x)
    res = [heapq.heappop(h) for _ in range(len(nums))]
    return res, sum(res)`,
    answer: 'O(n log n)',
    why: 'n вставок O(n log n) + n удалений O(n log n) + sum O(n) → O(2n log n + n) → O(n log n).',
  },
  {
    id: 'nlogn-half-sort-plus-lin',
    title: 'Сортировка половины массива + линейный проход',
    code: `def half_sort_and_scan(arr):
    mid = len(arr) // 2
    first_half = sorted(arr[:mid])
    total = sum(arr)
    return first_half[0] + total`,
    answer: 'O(n log n)',
    why: 'O((n/2) log(n/2) + n) — множитель 1/2 и младший член n уходят → O(n log n).',
  },
  {
    id: 'nlogn-sort-dedup',
    title: 'Сортировка + удаление дублей + разворот',
    code: `def unique_desc(arr):
    s = sorted(arr)
    res = []
    for x in s:
        if not res or res[-1] != x:
            res.append(x)
    return res[::-1]`,
    answer: 'O(n log n)',
    why: 'O(n log n + 2n) → старший член O(n log n).',
  },
  {
    id: 'nlogn-k-largest-full-sort',
    title: 'Топ-5 элементов через сортировку',
    code: `def top_five(arr):
    s = sorted(arr, reverse=True)
    return s[:5]`,
    answer: 'O(n log n)',
    why: 'Срез [:5] стоит O(1), а полная сортировка — O(n log n) → O(n log n + 1) → O(n log n).',
  },
  {
    id: 'nlogn-anagram-check-sort',
    title: 'Проверка анаграмм через сортировку строк',
    code: `def are_anagrams(s1, s2):
    if len(s1) != len(s2):
        return False
    return sorted(s1) == sorted(s2)`,
    answer: 'O(n log n)',
    why: 'Две сортировки и сравнение списков: O(2n log n + n) → O(n log n).',
  },
  {
    id: 'nlogn-greedy-tasks',
    title: 'Жадное планирование с сортировкой',
    code: `def max_events(intervals):
    intervals.sort(key=lambda x: x[1])
    count, last_end = 0, -10**9
    for start, end in intervals:
        if start >= last_end:
            count += 1
            last_end = end
    return count`,
    answer: 'O(n log n)',
    why: 'Сортировка O(n log n) + жадный проход O(n) → O(n log n).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // O(n^2) — 18 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'quad-plus-linear-const',
    title: 'Двойной цикл + линейный цикл + константа',
    code: `def mixed_quad(arr):
    n = len(arr)
    total = 0
    for i in range(n):
        for j in range(n):
            total += arr[i] * arr[j]
    for x in arr:
        total += x
    return total + 3`,
    answer: 'O(n^2)',
    why: 'Получаем O(n^2 + n + 3): младшие члены n и 3 отбрасываются → O(n^2).',
  },
  {
    id: 'quad-triangular-pairs',
    title: 'Перебор уникальных пар i < j',
    code: `def count_pairs(arr):
    n = len(arr)
    cnt = 0
    for i in range(n):
        for j in range(i + 1, n):
            if arr[i] + arr[j] == 0:
                cnt += 1
    return cnt`,
    answer: 'O(n^2)',
    why: 'Число итераций n(n - 1) / 2 = n²/2 - n/2 → O(n^2).',
  },
  {
    id: 'quad-bubble-sort',
    title: 'Пузырьковая сортировка + проверка',
    code: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return sum(arr)`,
    answer: 'O(n^2)',
    why: 'Пузырьковая сортировка O(n^2) + sum O(n) → O(n^2 + n) → O(n^2).',
  },
  {
    id: 'quad-insertion-sort',
    title: 'Сортировка вставками (худший случай)',
    code: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
    answer: 'O(n^2)',
    why: 'На обратно отсортированном массиве сумма сдвигов 1 + 2 + ... + (n-1) → O(n^2).',
  },
  {
    id: 'quad-selection-sort',
    title: 'Сортировка выбором (Selection Sort)',
    code: `def selection_sort(arr):
    n = len(arr)
    for i in range(n):
        m = i
        for j in range(i + 1, n):
            if arr[j] < arr[m]:
                m = j
        arr[i], arr[m] = arr[m], arr[i]
    return arr`,
    answer: 'O(n^2)',
    why: 'Всегда выполняется n(n-1)/2 сравнений → O(n^2).',
  },
  {
    id: 'quad-sort-plus-nested',
    title: 'Сортировка O(n log n) + двойной цикл',
    code: `def sort_and_matrix(arr):
    s = sorted(arr)
    ans = 0
    for i in range(len(s)):
        for j in range(len(s)):
            ans += abs(s[i] - s[j])
    return ans`,
    answer: 'O(n^2)',
    why: 'O(n log n + n^2): квадрат растёт быстрее n log n, младший член отбрасывается → O(n^2).',
  },
  {
    id: 'quad-list-insert-front',
    title: 'Многократная вставка в начало list (insert(0, x))',
    code: `def build_reversed(n):
    res = []
    for i in range(n):
        res.insert(0, i)
    return res`,
    answer: 'O(n^2)',
    why: 'insert(0, i) сдвигает все текущие элементы списка за O(i): 0 + 1 + ... + (n-1) → O(n^2).',
  },
  {
    id: 'quad-list-pop-front',
    title: 'Очередь на обычном list через pop(0)',
    code: `def drain_list(arr):
    q = arr[:]
    total = 0
    while q:
        total += q.pop(0)
    return total`,
    answer: 'O(n^2)',
    why: 'Копирование O(n) + каждый pop(0) сдвигает остаток списка O(k): O(n + n^2/2) → O(n^2).',
  },
  {
    id: 'quad-in-list-loop',
    title: 'Поиск в списке (x in list) внутри цикла',
    code: `def intersection_slow(a, b):
    common = []
    for x in a:
        if x in b:
            common.append(x)
    return common`,
    answer: 'O(n^2)',
    why: 'Для каждого из n элементов a выполняется линейный поиск в списке b за O(n) → O(n^2).',
  },
  {
    id: 'quad-bisect-insort',
    title: 'Поддержание отсортированного списка через bisect.insort',
    code: `import bisect

def insert_sorted_all(arr):
    res = []
    for x in arr:
        bisect.insort(res, x)
    return res`,
    answer: 'O(n^2)',
    why: 'bisect находит позицию за O(log n), но вставка в list сдвигает элементы за O(n): n × (log n + n) → O(n^2).',
  },
  {
    id: 'quad-dp-grid',
    title: 'Заполнение 2D-таблицы ДП размера n × n',
    code: `def grid_paths(n):
    dp = [[1] * n for _ in range(n)]
    for r in range(1, n):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[-1][-1]`,
    answer: 'O(n^2)',
    why: 'Инициализация n × n + проход по (n-1) × (n-1) ячейкам → O(2n^2) → O(n^2).',
  },
  {
    id: 'quad-adj-matrix-dfs',
    title: 'Обход графа на матрице смежности n × n',
    code: `def count_edges_matrix(mat):
    n = len(mat)
    deg = [0] * n
    for u in range(n):
        for v in range(n):
            deg[u] += mat[u][v]
    return sum(deg)`,
    answer: 'O(n^2)',
    why: 'Инициализация O(n) + обход матрицы n × n + sum O(n) → O(n^2 + 2n) → O(n^2).',
  },
  {
    id: 'quad-remove-duplicates-slow',
    title: 'Удаление дубликатов проверкой в результирующем списке',
    code: `def dedup_slow(arr):
    out = []
    for x in arr:
        if x not in out:
            out.append(x)
    return out`,
    answer: 'O(n^2)',
    why: 'x not in out сканирует растущий список out до n раз: O(n^2 / 2) → O(n^2).',
  },
  {
    id: 'quad-slice-sum-inside',
    title: 'Срез и сумма остатка внутри цикла',
    code: `def suffix_sums_slow(arr):
    res = []
    for i in range(len(arr)):
        res.append(sum(arr[i:]))
    return res`,
    answer: 'O(n^2)',
    why: 'Срез arr[i:] и sum() на шаге i стоят O(n - i): сумма n + (n-1) + ... + 1 → O(n^2).',
  },
  {
    id: 'quad-two-disjoint-quad-loops',
    title: 'Два последовательных двойных цикла',
    code: `def two_matrices(n):
    s = 0
    for i in range(n):
        for j in range(n):
            s += i + j
    for i in range(n):
        for j in range(i):
            s -= 1
    return s`,
    answer: 'O(n^2)',
    why: 'O(n^2 + n^2 / 2) = O(1.5 n^2) → отбрасываем константу 1.5 → O(n^2).',
  },
  {
    id: 'quad-lcs-dp',
    title: 'Наибольшая общая подпоследовательность (две строки длины n)',
    code: `def lcs(a, b):
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[n][m]`,
    answer: 'O(n^2)',
    why: 'Для строк длины ~n заполняется таблица (n + 1) × (n + 1) → O(n^2).',
  },
  {
    id: 'quad-string-concat-loop',
    title: 'Сложение строк += в цикле в старом стиле (без оптимизаций)',
    code: `def repeat_build(arr):
    out = []
    for i in range(len(arr)):
        row = [arr[j] for j in range(i + 1)]
        out.append(sum(row))
    return out`,
    answer: 'O(n^2)',
    why: 'На шаге i строится список длины i + 1 и считается sum: 1 + 2 + ... + n → O(n^2).',
  },
  {
    id: 'quad-count-inversions-naive',
    title: 'Наивный подсчёт инверсий + линейный финал',
    code: `def inversions(arr):
    n = len(arr)
    inv = 0
    for i in range(n):
        for j in range(i + 1, n):
            if arr[i] > arr[j]:
                inv += 1
    return inv + len(arr) * 2`,
    answer: 'O(n^2)',
    why: 'O(n(n-1)/2 + 1) → старший член n²/2 → O(n^2).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // O(n^3) — 8 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'cube-triple-loop-plus',
    title: 'Тройной цикл + двойной цикл + константа',
    code: `def cube_plus(n):
    ans = 0
    for i in range(n):
        for j in range(n):
            for k in range(n):
                ans += i + j + k
    for i in range(n):
        for j in range(n):
            ans -= 1
    return ans + 42`,
    answer: 'O(n^3)',
    why: 'O(n^3 + n^2 + 42): младшие члены n² и 42 отбрасываются → O(n^3).',
  },
  {
    id: 'cube-matrix-mult',
    title: 'Умножение квадратных матриц n × n',
    code: `def matmul(A, B):
    n = len(A)
    C = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                C[i][j] += A[i][k] * B[k][j]
    return C`,
    answer: 'O(n^3)',
    why: 'Инициализация O(n^2) + три вложенных цикла по n → O(n^3 + n^2) → O(n^3).',
  },
  {
    id: 'cube-floyd-warshall',
    title: 'Алгоритм Флойда–Уоршелла',
    code: `def floyd_warshall(dist):
    n = len(dist)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    return dist`,
    answer: 'O(n^3)',
    why: 'Три вложенных цикла от 0 до n - 1: ровно n³ итераций → O(n^3).',
  },
  {
    id: 'cube-3sum-naive',
    title: 'Наивный поиск троек с нулевой суммой',
    code: `def three_sum_count(arr):
    n = len(arr)
    cnt = 0
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if arr[i] + arr[j] + arr[k] == 0:
                    cnt += 1
    return cnt`,
    answer: 'O(n^3)',
    why: 'Число троек n(n-1)(n-2)/6 = n³/6 - ... → константный делитель 6 и младшие члены уходят → O(n^3).',
  },
  {
    id: 'cube-count-triangles',
    title: 'Подсчёт треугольников в графе по матрице',
    code: `def count_triangles(adj):
    n = len(adj)
    tri = 0
    for u in range(n):
        for v in range(u + 1, n):
            if adj[u][v]:
                for w in range(v + 1, n):
                    if adj[v][w] and adj[u][w]:
                        tri += 1
    return tri`,
    answer: 'O(n^3)',
    why: 'В плотном графе перебираются все тройки (u, v, w): O(n^3 / 6) → O(n^3).',
  },
  {
    id: 'cube-3d-dp',
    title: 'Заполнение трёхмерной таблицы ДП n × n × n',
    code: `def dp_3d(n):
    dp = [[[0] * n for _ in range(n)] for _ in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                dp[i][j][k] = i ^ j ^ k
    return dp[-1][-1][-1]`,
    answer: 'O(n^3)',
    why: 'Создание и заполнение куба n × n × n → O(2n^3) → O(n^3).',
  },
  {
    id: 'cube-n-runs-of-quad',
    title: 'n запусков квадратичного цикла + сортировка',
    code: `def n_quad_runs(arr):
    s = sorted(arr)
    n = len(s)
    total = 0
    for step in range(n):
        for i in range(n):
            for j in range(i + 1, n):
                total += s[i] + s[j] + step
    return total`,
    answer: 'O(n^3)',
    why: 'O(n log n + n · n²/2) → старший член n³ → O(n^3).',
  },
  {
    id: 'cube-interval-dp',
    title: 'Интервальное ДП (разбиение по точке split)',
    code: `def interval_dp(n):
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):
        for l in range(n - length + 1):
            r = l + length - 1
            for mid in range(l, r):
                dp[l][r] = max(dp[l][r], dp[l][mid] + dp[mid + 1][r])
    return dp[0][n - 1]`,
    answer: 'O(n^3)',
    why: 'Тройной цикл по длине, левой границе и точке разбиения: O(n^3 / 6) → O(n^3).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // O(2^n) — 8 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'exp-fibonacci-naive',
    title: 'Наивный рекурсивный Фибоначчи',
    code: `def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)`,
    answer: 'O(2^n)',
    why: 'Каждый вызов порождает два рекурсивных вызова глубиной до n: O(2^n).',
  },
  {
    id: 'exp-subsets-count',
    title: 'Рекурсивный перебор всех подмножеств',
    code: `def count_subsets_with_sum(nums, i, target):
    if target == 0:
        return 1
    if i == len(nums) or target < 0:
        return 0
    take = count_subsets_with_sum(nums, i + 1, target - nums[i])
    skip = count_subsets_with_sum(nums, i + 1, target)
    return take + skip`,
    answer: 'O(2^n)',
    why: 'На каждом из n элементов есть 2 ветки (взять или пропустить): O(2^n).',
  },
  {
    id: 'exp-hanoi',
    title: 'Ханойские башни (рекурсия без циклов)',
    code: `def hanoi(n, src, dst, aux):
    if n == 0:
        return 0
    moves = hanoi(n - 1, src, aux, dst)
    moves += 1
    moves += hanoi(n - 1, aux, dst, src)
    return moves`,
    answer: 'O(2^n)',
    why: 'T(n) = 2T(n - 1) + 1 = 2^n - 1 → O(2^n).',
  },
  {
    id: 'exp-bitmask-loop',
    title: 'Перебор всех 2^n битовых масок',
    code: `def count_masks(n):
    cnt = 0
    for mask in range(1 << n):
        if mask & 1:
            cnt += 1
    return cnt + n`,
    answer: 'O(2^n)',
    why: '1 << n равно 2^n; цикл делает 2^n итераций + O(1) внутри → O(2^n + n) → O(2^n).',
  },
  {
    id: 'exp-knapsack-naive',
    title: 'Наивный рюкзак 0/1 без мемоизации',
    code: `def knapsack(w, v, i, cap):
    if i == len(w) or cap == 0:
        return 0
    res = knapsack(w, v, i + 1, cap)
    if w[i] <= cap:
        res = max(res, v[i] + knapsack(w, v, i + 1, cap - w[i]))
    return res`,
    answer: 'O(2^n)',
    why: 'Без кэширования дерево решений ветвится на 2 на каждом предмете: O(2^n).',
  },
  {
    id: 'exp-climb-stairs-naive',
    title: 'Рекурсивная лесенка (шаг 1 или 2)',
    code: `def climb(n):
    if n <= 2:
        return max(1, n)
    return climb(n - 1) + climb(n - 2) + 0`,
    answer: 'O(2^n)',
    why: 'Бинарное дерево рекурсивных вызовов глубины n: O(2^n).',
  },
  {
    id: 'exp-binary-strings',
    title: 'Подсчёт всех двоичных веток глубины n',
    code: `def gen_bits(n, ones=0):
    if n == 0:
        return 1 if ones % 2 == 0 else 0
    return gen_bits(n - 1, ones) + gen_bits(n - 1, ones + 1)`,
    answer: 'O(2^n)',
    why: 'Два рекурсивных вызова на глубине n: 2^n листьев → O(2^n).',
  },
  {
    id: 'exp-double-tree-plus-sort',
    title: 'Сортировка + экспоненциальный перебор',
    code: `def solve(nums):
    nums = sorted(nums)
    def dfs(i, acc):
        if i == len(nums):
            return 1 if acc == 0 else 0
        return dfs(i + 1, acc + nums[i]) + dfs(i + 1, acc - nums[i])
    return dfs(0, 0)`,
    answer: 'O(2^n)',
    why: 'O(n log n + 2^n): экспонента полностью доминирует над n log n → O(2^n).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // O(n!) — 6 задач
  // ════════════════════════════════════════════════════════════════════════
  {
    id: 'fact-permutations',
    title: 'Перебор всех перестановок itertools.permutations',
    code: `from itertools import permutations

def count_good_perms(arr):
    cnt = 0
    for p in permutations(arr):
        if p[0] < p[-1]:
            cnt += 1
    return cnt`,
    answer: 'O(n!)',
    why: 'Всего перестановок массива длины n ровно n!, для каждой проверка O(1) → O(n!).',
  },
  {
    id: 'fact-recursive-loop',
    title: 'Рекурсия с циклом длины n на каждом уровне',
    code: `def perm_tree(n):
    if n <= 1:
        return 1
    total = 0
    for _ in range(n):
        total += perm_tree(n - 1)
    return total`,
    answer: 'O(n!)',
    why: 'T(n) = n · T(n - 1) → n · (n - 1) · ... · 1 = n! → O(n!).',
  },
  {
    id: 'fact-tsp-bruteforce',
    title: 'Задача коммивояжёра полным перебором',
    code: `from itertools import permutations

def tsp_naive(cities, cost):
    best = 10**9
    for route in permutations(cities):
        if cost[route[0]][route[-1]] < best:
            best = cost[route[0]][route[-1]]
    return best`,
    answer: 'O(n!)',
    why: 'Перебор всех n! маршрутов → O(n!).',
  },
  {
    id: 'fact-n-queens-unpruned',
    title: 'Расстановка n фигур на строках без отсечений',
    code: `def place_rooks(row, used_cols, n):
    if row == n:
        return 1
    ways = 0
    for col in range(n):
        if col not in used_cols:
            used_cols.add(col)
            ways += place_rooks(row + 1, used_cols, n)
            used_cols.remove(col)
    return ways`,
    answer: 'O(n!)',
    why: 'На 0-й строке n вариантов, на 1-й (n-1), ..., итого n! веток → O(n!).',
  },
  {
    id: 'fact-plus-quad',
    title: 'Двойной цикл + перебор перестановок',
    code: `from itertools import permutations

def mixed_factorial(arr):
    s = 0
    for i in range(len(arr)):
        for j in range(len(arr)):
            s += arr[i] + arr[j]
    cnt = 0
    for p in permutations(arr):
        cnt += p[0]
    return s + cnt`,
    answer: 'O(n!)',
    why: 'O(n^2 + n!): факториал растёт быстрее n² → O(n!).',
  },
  {
    id: 'fact-backtrack-all-orders',
    title: 'Backtracking генерации всех порядков',
    code: `def count_orders(used, k, n):
    if k == n:
        return 1
    res = 0
    for i in range(n):
        if not used[i]:
            used[i] = True
            res += count_orders(used, k + 1, n)
            used[i] = False
    return res`,
    answer: 'O(n!)',
    why: 'Число допустимых последовательностей длины n без повторов равно n! → O(n!).',
  },
]
