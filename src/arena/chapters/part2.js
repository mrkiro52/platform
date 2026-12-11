// Главы 6–10 Python Arena: циклы, функции, исключения, ООП и продвинутый Python.

export const CHAPTERS_PART2 = [
  {
    id: 6,
    slug: 'loops',
    title: 'Циклы',
    subtitle: 'for и range(), while, break/continue/else, enumerate(), zip() и вложенные циклы',
    code: '06',
    zone: 'Зона 06 · Конвейер повторений',
    story: 'Компьютер не устаёт повторять действия миллионы раз в секунду. Почини конвейеры циклов и научись управлять каждой итерацией!',
    levels: [
      {
        id: 'c6_l1',
        title: 'Цикл for и range()',
        xp: 120,
        visual: {
          kind: 'pipeline',
          caption: 'range(start, stop, step) генерирует числа от start до stop - 1',
          steps: ['range(1, 6)', 'i = 1', 'i = 2', 'i = 3', 'i = 4', 'i = 5'],
        },
        theory: [
          '`for i in range(1, 6):` перебирает числа `1, 2, 3, 4, 5` (верхняя граница `6` не включается!).',
          'Можно задать и шаг: `range(0, 10, 2)` выдаст `0, 2, 4, 6, 8`.',
        ],
        example: `acc = 0
for num in range(1, 4):   # переберёт 1, 2, 3
    acc += num * 10       # прибавит 10, 20, 30
print(acc)                # 60`,
        task: 'С помощью цикла `for` и `range(1, 6)` посчитай сумму квадратов чисел от `1` до `5` (`1² + 2² + 3² + 4² + 5²`) и выведи итоговое число.',
        expectedDisplay: '55',
        starter: 'total = 0\nfor i in range(1, 6):\n    # прибавь i * i к total\n\nprint(total)\n',
        hint: 'Внутри цикла с отступом 4 пробела увеличивай переменную total на квадрат текущего числа i.',
        answer: `total = 0
for i in range(1, 6):
    total += i * i

print(total)`,
        tests: [
          { output: '55' },
        ],
      },
      {
        id: 'c6_l2',
        title: 'Цикл while',
        xp: 120,
        defaultStdin: '16',
        visual: {
          kind: 'flow',
          caption: 'while крутится, пока условие остаётся истинным (True)',
          branches: [
            { cond: 'while energy > 1:', res: 'energy //= 2 · steps += 1' },
            { cond: 'когда energy == 1:', res: 'выход из цикла' },
          ],
        },
        theory: [
          '`while` используется, когда заранее неизвестно число повторений. Главное — менять переменную внутри цикла, чтобы он не стал бесконечным!',
        ],
        example: `hp = 100
hits = 0
while hp > 20:
    hp -= 30
    hits += 1
print(hits)     # 3 (100 -> 70 -> 40 -> 10)`,
        task: 'Считай целое число `n = int(input())`. Пока `n > 1`, дели его нацело на 2 (`n //= 2`) и считай количество делений в `steps`. Выведи `steps`.',
        expectedDisplay: '4',
        starter: 'n = int(input())\nsteps = 0\n\nwhile n > 1:\n    # подели n на 2 нацело и увеличь steps\n\nprint(steps)\n',
        hint: 'На каждом шаге цикла уменьшай n с помощью целочисленного деления //= 2 и прибавляй 1 к счётчику steps.',
        answer: `n = int(input())
steps = 0

while n > 1:
    n //= 2
    steps += 1

print(steps)`,
        tests: [
          { input: '16', output: '4' },
          { input: '1', output: '0' },
          { input: '32', output: '5' },
        ],
      },
      {
        id: 'c6_l3',
        title: 'break, continue и else в циклах',
        xp: 140,
        visual: {
          kind: 'types',
          caption: 'Команды управления потоком внутри цикла',
          items: [
            { tag: 'continue', sample: 'Пропуск шага', desc: 'Переходит сразу к следующей итерации' },
            { tag: 'break', sample: 'Стоп-кран', desc: 'Мгновенно завершает весь цикл' },
            { tag: 'for ... else:', sample: 'Без break', desc: 'Блок else сработает, только если НЕ было break!' },
          ],
        },
        theory: [
          '`continue` пропускает текущий элемент и переходит к следующему, `break` выходит из цикла совсем.',
          'Фишка Python: блок `else:` после цикла выполняется, только если цикл дошёл до конца **без единого `break`**.',
        ],
        example: `nums = [3, -1, 7, 99, 5]
for x in nums:
    if x < 0:
        continue       # -1 пропускаем
    if x == 99:
        break          # на 99 выходим
    print(x)           # напечатает 3 и 7`,
        task: 'Дан список `codes = [10, -5, 20, 0, 30]`. Перебери его: отрицательные числа пропускай (`continue`), при встрече `0` останови цикл (`break`), а положительные печатай. В конце выведи `"DONE"`.',
        expectedDisplay: '10\n20\nDONE',
        starter: 'codes = [10, -5, 20, 0, 30]\n\nfor c in codes:\n    # пропусти отрицательные, остановись на 0, иначе напечатай c\n\nprint("DONE")\n',
        hint: 'Внутри цикла поставь две проверки: сначала на отрицательное число (continue), затем на равенство нулю (break), а после них — вывод числа.',
        answer: `codes = [10, -5, 20, 0, 30]

for c in codes:
    if c < 0:
        continue
    if c == 0:
        break
    print(c)

print("DONE")`,
        tests: [
          { output: '10\n20\nDONE' },
        ],
      },
      {
        id: 'c6_l4',
        title: 'Итерация по спискам, строкам и словарям',
        xp: 130,
        visual: {
          kind: 'boxes',
          caption: 'Цикл for напрямую шагает по элементам любой коллекции',
          items: [
            { name: 'for ch in "ABC":', value: 'символы строки', type: 'str' },
            { name: 'for k, v in d.items():', value: 'ключ и значение словаря', type: 'dict' },
          ],
        },
        theory: [
          'В Python не нужны индексы, чтобы обойти коллекцию: `for item in items:` берёт сами элементы.',
          'А для словаря `for key, val in data.items():` сразу даёт и ключ, и значение на каждом шаге!',
        ],
        example: `prices = {"tea": 120, "coffee": 200}
for item, cost in prices.items():
    print(f"{item} -> {cost}")
# tea -> 120
# coffee -> 200`,
        task: 'Дан словарь `loot = {"gold": 50, "gems": 15}`. Обойди его через `.items()` и для каждой пары выведи строку `f"{key}: {val}"`.',
        expectedDisplay: 'gold: 50\ngems: 15',
        starter: 'loot = {"gold": 50, "gems": 15}\n# Обойди словарь через .items() и выведи строки\n',
        hint: 'Напиши цикл for с распаковкой пары ключ-значение из метода .items() и внутри выведи f-строку.',
        answer: `loot = {"gold": 50, "gems": 15}
for key, val in loot.items():
    print(f"{key}: {val}")`,
        tests: [
          { output: 'gold: 50\ngems: 15' },
        ],
      },
      {
        id: 'c6_l5',
        title: 'Функции enumerate() и zip()',
        xp: 140,
        visual: {
          kind: 'compare',
          caption: 'Два любимых инструмента Python-разработчиков на собеседованиях',
          leftTitle: 'enumerate(items, start=1)',
          leftItems: ['Даёт пару (номер, элемент)', '1 -> "Aria", 2 -> "Max"'],
          rightTitle: 'zip(names, scores)',
          rightItems: ['Сшивает два списка попарно', '("Aria", 95), ("Max", 88)'],
        },
        theory: [
          '`enumerate(seq, start=1)` избавляет от ручных счётчиков `i += 1`.',
          '`zip(a, b)` идёт по двум спискам параллельно, соединяя их элементы в пары.',
        ],
        example: `cities = ["Tokyo", "Seoul"]
codes = ["TYO", "SEL"]
for pos, (city, code) in enumerate(zip(cities, codes), start=1):
    print(f"{pos}) {city} [{code}]")
# 1) Tokyo [TYO]
# 2) Seoul [SEL]`,
        task: 'Даны списки `heroes = ["Aria", "Max", "Leo"]` и `scores = [95, 88, 100]`. Скомбинируй `enumerate(zip(heroes, scores), start=1)` и выведи строки вида `1. Aria - 95`.',
        expectedDisplay: '1. Aria - 95\n2. Max - 88\n3. Leo - 100',
        starter: 'heroes = ["Aria", "Max", "Leo"]\nscores = [95, 88, 100]\n\nfor idx, (hero, score) in enumerate(zip(heroes, scores), start=1):\n    # выведи отформатированную строку\n',
        hint: 'Заголовок цикла уже написан — внутри нужно только отформатировать idx, hero и score в f-строку через точку и дефис.',
        answer: `heroes = ["Aria", "Max", "Leo"]
scores = [95, 88, 100]

for idx, (hero, score) in enumerate(zip(heroes, scores), start=1):
    print(f"{idx}. {hero} - {score}")`,
        tests: [
          { output: '1. Aria - 95\n2. Max - 88\n3. Leo - 100' },
        ],
      },
      {
        id: 'c6_l6',
        title: 'Вложенные циклы',
        xp: 140,
        visual: {
          kind: 'boxes',
          caption: 'Внешний цикл выбирает строку, внутренний — столбец',
          items: [
            { name: 'row = 1', value: '1*1=1  1*2=2  1*3=3', type: 'grid' },
            { name: 'row = 2', value: '2*1=2  2*2=4  2*3=6', type: 'grid' },
          ],
        },
        theory: [
          'На один шаг внешнего цикла внутренний цикл пробегает от начала до конца. Так обходят таблицы, сетки координат и матрицы.',
        ],
        example: `for x in range(1, 3):
    line = []
    for y in range(1, 3):
        line.append(f"{x*y}")
    print(" ".join(line))
# 1 2
# 2 4`,
        task: 'Построй мини-сетку координат `2 × 3`: внешний цикл `r` от `1` до `2`, внутренний `c` от `1` до `3`. Собери для каждой строки элементы `f"{r}:{c}"` через пробел и выведи две строки.',
        expectedDisplay: '1:1 1:2 1:3\n2:1 2:2 2:3',
        starter: 'for r in range(1, 3):\n    row = []\n    for c in range(1, 4):\n        # добавь f"{r}:{c}" в row\n    print(" ".join(row))\n',
        hint: 'Во внутреннем цикле добавляй в список row строку формата f"{r}:{c}" методом .append().',
        answer: `for r in range(1, 3):
    row = []
    for c in range(1, 4):
        row.append(f"{r}:{c}")
    print(" ".join(row))`,
        tests: [
          { output: '1:1 1:2 1:3\n2:1 2:2 2:3' },
        ],
      },
    ],
  },

  {
    id: 7,
    slug: 'functions',
    title: 'Функции',
    subtitle: 'def, параметры, return, значения по умолчанию, *args/**kwargs, scope, lambda и рекурсия',
    code: '07',
    zone: 'Зона 07 · Инженерный цех функций',
    story: 'Хватит копировать один и тот же код! Упакуй логику в переиспользуемые функции — от простого def до рекурсии и *args / **kwargs.',
    levels: [
      {
        id: 'c7_l1',
        title: 'Определение функции (def)',
        xp: 120,
        visual: {
          kind: 'machine',
          caption: 'def создаёт именованную команду, которую можно вызывать сколько угодно раз',
          input: 'вызов battle_cry()',
          fn: 'def battle_cry():',
          output: '"Арена ждёт!"',
        },
        theory: [
          'Ключевое слово `def` объявляет функцию. Сам блок `def` ничего не запускает — он только учит Python новой команде, пока ты не вызовешь её со скобками `battle_cry()`.',
        ],
        example: `def ping():
    print("PONG")

ping()   # PONG
ping()   # PONG`,
        task: 'Объяви функцию `battle_cry()`, которая печатает `"Арена ждёт!"`, и вызови её два раза подряд.',
        expectedDisplay: 'Арена ждёт!\nАрена ждёт!',
        starter: 'def battle_cry():\n    # напечатай фразу\n\n# вызови функцию дважды\n',
        hint: 'Внутри def напиши print(...) с нужной фразой, а ниже на уровне без отступа дважды вызови функцию со скобками.',
        answer: `def battle_cry():
    print("Арена ждёт!")

battle_cry()
battle_cry()`,
        tests: [
          { output: 'Арена ждёт!\nАрена ждёт!' },
          { code: 'assert callable(battle_cry)', label: 'Функция battle_cry объявлена' },
        ],
      },
      {
        id: 'c7_l2',
        title: 'Аргументы и параметры',
        xp: 120,
        visual: {
          kind: 'machine',
          caption: 'Параметры — это входные слоты функции; аргументы — конкретные значения при вызове',
          input: '("Kiro", 5)',
          fn: 'def greet(name, lvl):',
          output: '"Привет, Kiro [lvl 5]"',
        },
        theory: [
          'Переменные в скобках при объявлении `def greet(name, lvl):` называют **параметрами**, а переданные при вызове `greet("Kiro", 5)` данные — **аргументами**.',
        ],
        example: `def show_card(user, points):
    print(f"Игрок: {user} ({points})")

show_card("Elena", 40)  # Игрок: Elena (40)`,
        task: 'Напиши функцию `greet(name, lvl)`, которая печатает `f"Привет, {name} [lvl {lvl}]"`. Вызови её для `("Kiro", 5)`.',
        expectedDisplay: 'Привет, Kiro [lvl 5]',
        starter: 'def greet(name, lvl):\n    pass\n\ngreet("Kiro", 5)\n',
        hint: 'Удали заглушку pass и напиши вместо неё print() с f-строкой, подставляя параметры name и lvl.',
        answer: `def greet(name, lvl):
    print(f"Привет, {name} [lvl {lvl}]")

greet("Kiro", 5)`,
        tests: [
          { output: 'Привет, Kiro [lvl 5]' },
        ],
      },
      {
        id: 'c7_l3',
        title: 'Возврат значения (return)',
        xp: 130,
        visual: {
          kind: 'compare',
          caption: 'print() просто пишет на экран, а return отдаёт результат обратно в программу!',
          leftTitle: 'print() внутри функции',
          leftItems: ['На экран вывелось, но функция вернула None'],
          rightTitle: 'return результат',
          rightItems: ['Результат можно сохранить: dmg = calc_damage(10, 3)'],
        },
        theory: [
          'Настоящие функции редко печатают сами — они **возвращают** результат через `return`, чтобы его можно было использовать в дальнейших расчётах. После `return` функция сразу завершает работу.',
        ],
        example: `def clamp_zero(value):
    return max(0, value)

res = clamp_zero(-15)   # вернёт 0
print(res)              # 0`,
        task: 'Напиши функцию `calc_damage(attack, armor)`, которая **возвращает** (`return`) `max(0, attack - armor)`. Выведи результаты вызовов `calc_damage(50, 20)` и `calc_damage(10, 25)` на двух строках.',
        expectedDisplay: '30\n0',
        starter: 'def calc_damage(attack, armor):\n    # верни max(0, attack - armor)\n\nprint(calc_damage(50, 20))\nprint(calc_damage(10, 25))\n',
        hint: 'Внутри функции используй ключевое слово return и встроенную функцию max(), чтобы урон не опускался ниже нуля.',
        answer: `def calc_damage(attack, armor):
    return max(0, attack - armor)

print(calc_damage(50, 20))
print(calc_damage(10, 25))`,
        tests: [
          { call: 'calc_damage(50, 20)', expected: '30' },
          { call: 'calc_damage(10, 25)', expected: '0' },
          { output: '30\n0' },
        ],
      },
      {
        id: 'c7_l4',
        title: 'Аргументы по умолчанию',
        xp: 130,
        visual: {
          kind: 'machine',
          caption: 'Если аргумент не передали при вызове — подставится значение по умолчанию',
          input: 'power(5) / power(5, 3)',
          fn: 'def power(x, exp=2):',
          output: '25 / 125',
        },
        theory: [
          'Параметру можно задать запасное значение: `def power(x, exp=2):`. Тогда `power(5)` возведёт в квадрат, а `power(5, 3)` — в куб!',
        ],
        example: `def add_tax(amount, rate=10):
    return amount + rate

print(add_tax(100))       # 110 (взялось rate=10)
print(add_tax(100, 25))   # 125 (передали rate=25)`,
        task: 'Реализуй функцию `power(x, exp=2)`, возвращающую `x ** exp`. Выведи `power(5)` и `power(5, 3)` на отдельных строках.',
        expectedDisplay: '25\n125',
        starter: 'def power(x, exp=2):\n    return x ** exp\n\n# Выведи power(5) и power(5, 3)\n',
        hint: 'Функция уже написана — добавь два вызова print() с одним и с двумя аргументами.',
        answer: `def power(x, exp=2):
    return x ** exp

print(power(5))
print(power(5, 3))`,
        tests: [
          { call: 'power(6)', expected: '36' },
          { call: 'power(2, 5)', expected: '32' },
          { output: '25\n125' },
        ],
      },
      {
        id: 'c7_l5',
        title: 'Позиционные и именованные аргументы',
        xp: 130,
        visual: {
          kind: 'boxes',
          caption: 'Именованные аргументы можно передавать в любом порядке — код читается как книга',
          items: [
            { name: 'Позиционно', value: 'make_hero("Aria", "Mage", 100)', type: 'pos' },
            { name: 'По именам', value: 'make_hero(hp=100, role="Mage", name="Aria")', type: 'kw' },
          ],
        },
        theory: [
          'При вызове аргументы можно передавать по позиции или явно по имени (`role="Mage"`). Главное правило: позиционные аргументы всегда идут **до** именованных.',
        ],
        example: `def make_tag(kind, text):
    return f"[{kind}] {text}"

print(make_tag(text="Готово", kind="INFO"))  # [INFO] Готово`,
        task: 'Функция `format_hero(name, role, hp)` возвращает `f"{name}:{role}:{hp}"`. Вызови её с именованными аргументами в обратном порядке `(hp=150, role="Tank", name="Bair")` и выведи результат.',
        expectedDisplay: 'Bair:Tank:150',
        starter: 'def format_hero(name, role, hp):\n    return f"{name}:{role}:{hp}"\n\n# Вызови format_hero с именованными аргументами\n',
        hint: 'Передай значения в format_hero(...), явно указав имена параметров через =, и оберни вызов в print().',
        answer: `def format_hero(name, role, hp):
    return f"{name}:{role}:{hp}"

print(format_hero(hp=150, role="Tank", name="Bair"))`,
        tests: [
          { output: 'Bair:Tank:150' },
          { call: 'format_hero(hp=90, role="Scout", name="Eve")', expected: "'Eve:Scout:90'" },
        ],
      },
      {
        id: 'c7_l6',
        title: 'Произвольные аргументы: *args и **kwargs',
        xp: 150,
        visual: {
          kind: 'compare',
          caption: 'Звёздочки собирают любое количество переданных аргументов',
          leftTitle: '*args → кортеж (tuple)',
          leftItems: ['sum_all(1, 2, 3)', 'args == (1, 2, 3)'],
          rightTitle: '**kwargs → словарь (dict)',
          rightItems: ['config(host="db", port=5432)', 'kwargs == {"host": "db", "port": 5432}'],
        },
        theory: [
          '`*args` собирает сколько угодно позиционных аргументов в кортеж `tuple`.',
          '`**kwargs` собирает любые именованные аргументы в словарь `dict`.',
        ],
        example: `def stats(*args, **kwargs):
    return f"count={len(args)}, opts={list(kwargs.keys())}"

print(stats(5, 10, 15, fast=True))
# count=3, opts=['fast']`,
        task: 'Напиши функцию `summarize(*args, **kwargs)`, которая возвращает строку `f"sum={sum(args)}, keys={len(kwargs)}"`. Выведи `summarize(10, 20, 30, mode="fast", retry=True)`.',
        expectedDisplay: 'sum=60, keys=2',
        starter: 'def summarize(*args, **kwargs):\n    # верни строку с суммой args и числом ключей kwargs\n\nprint(summarize(10, 20, 30, mode="fast", retry=True))\n',
        hint: 'Используй sum(args) для суммы позиционных аргументов и len(kwargs) для подсчёта именованных параметров, обернув всё в f-строку с return.',
        answer: `def summarize(*args, **kwargs):
    return f"sum={sum(args)}, keys={len(kwargs)}"

print(summarize(10, 20, 30, mode="fast", retry=True))`,
        tests: [
          { output: 'sum=60, keys=2' },
          { call: 'summarize(1, 2, a=1)', expected: "'sum=3, keys=1'" },
        ],
      },
      {
        id: 'c7_l7',
        title: 'Область видимости переменных (local vs global)',
        xp: 140,
        visual: {
          kind: 'compare',
          caption: 'Локальные переменные живут только внутри функции и не портят глобальные',
          leftTitle: 'Global (снаружи функции)',
          leftItems: ['multiplier = 10', 'Видна отовсюду для чтения'],
          rightTitle: 'Local (внутри функции)',
          rightItems: ['temp = x * multiplier', 'Исчезает сразу после return'],
        },
        theory: [
          'Переменная, созданная внутри функции, **локальна** — снаружи о ней никто не знает. Даже если снаружи есть переменная с таким же именем, функция создаст свою локальную копию, не затирая глобальную.',
          'Менять глобальные переменные через `global` в реальных проектах избегают — лучше передать значение аргументом и вернуть новый результат через `return`!',
        ],
        example: `tax = 5

def calc_total(price):
    total = price + tax   # tax читается, total локальная
    return total

print(calc_total(100))    # 105
print(tax)                # 5 (глобальная не изменилась)`,
        task: 'Глобальная переменная `bonus = 10`. Напиши чистую функцию `apply_bonus(score, extra)`, которая создаёт локальную переменную `result = score + bonus + extra` и возвращает её. Выведи `apply_bonus(100, 5)` и на второй строке сам `bonus`.',
        expectedDisplay: '115\n10',
        starter: 'bonus = 10\n\ndef apply_bonus(score, extra):\n    # вычисли result и верни его\n\nprint(apply_bonus(100, 5))\nprint(bonus)\n',
        hint: 'Внутри функции сложи аргументы с глобальной переменной bonus, сохрани в result и верни это значение через return.',
        answer: `bonus = 10

def apply_bonus(score, extra):
    result = score + bonus + extra
    return result

print(apply_bonus(100, 5))
print(bonus)`,
        tests: [
          { output: '115\n10' },
          { call: 'apply_bonus(50, 20)', expected: '80' },
        ],
      },
      {
        id: 'c7_l8',
        title: 'Лямбда-функции (lambda)',
        xp: 140,
        visual: {
          kind: 'machine',
          caption: 'lambda — компактная безымянная функция из одного выражения (идеальна для key=)',
          input: '[("Max", 80), ("Aria", 95)]',
          fn: 'sorted(players, key=lambda p: p[1])',
          output: '[("Max", 80), ("Aria", 95)]',
        },
        theory: [
          '`lambda x: x * 2` — это короткая однострочная функция без `def` и без слова `return`. Чаще всего её передают в `sorted(..., key=lambda ...)` для сортировки по нужному полю!',
        ],
        example: `items = [("pen", 50), ("book", 300)]
by_price = sorted(items, key=lambda item: item[1], reverse=True)
print([x[0] for x in by_price])   # ['book', 'pen']`,
        task: 'Дан список игроков `players = [("Max", 80), ("Aria", 95), ("Leo", 60)]`. Отсортируй его по очкам (второму элементу кортежа `p[1]`) по **убыванию** (`reverse=True`) с помощью `sorted` и `lambda`, и выведи список имён лидеров `[p[0] for p in top]`.',
        expectedDisplay: "['Aria', 'Max', 'Leo']",
        starter: 'players = [("Max", 80), ("Aria", 95), ("Leo", 60)]\n\ntop = sorted(players, key=lambda p: p[1], reverse=True)\n# выведи список имён из top\n',
        hint: 'Список top уже отсортирован. Собери из него имена через list comprehension [p[0] for p in top] и передай в print().',
        answer: `players = [("Max", 80), ("Aria", 95), ("Leo", 60)]

top = sorted(players, key=lambda p: p[1], reverse=True)
print([p[0] for p in top])`,
        tests: [
          { output: "['Aria', 'Max', 'Leo']" },
        ],
      },
      {
        id: 'c7_l9',
        title: 'Рекурсия (базово)',
        xp: 160,
        visual: {
          kind: 'pipeline',
          caption: 'Функция вызывает саму себя, пока не дойдёт до базового случая!',
          steps: ['fact(4)', '4 * fact(3)', '4 * 3 * fact(2)', '4 * 3 * 2 * fact(1)', '24'],
        },
        theory: [
          'Рекурсия — когда функция вызывает саму себя на задаче меньшего размера.',
          'У любой рекурсии **обязан быть базовый случай** (условие остановки, например `if n <= 1: return 1`), иначе вызовы никогда не закончатся!',
        ],
        example: `def sum_to(n):
    if n <= 1:
        return 1
    return n + sum_to(n - 1)

print(sum_to(4))   # 4 + 3 + 2 + 1 = 10`,
        task: 'Напиши рекурсивную функцию `factorial(n)`: если `n <= 1`, верни `1`; иначе верни `n * factorial(n - 1)`. Выведи `factorial(5)`.',
        expectedDisplay: '120',
        starter: 'def factorial(n):\n    if n <= 1:\n        return 1\n    # верни рекурсивный шаг\n\nprint(factorial(5))\n',
        hint: 'После базового случая верни произведение текущего числа n на результат вызова этой же функции для n - 1.',
        answer: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))`,
        tests: [
          { call: 'factorial(5)', expected: '120' },
          { call: 'factorial(0)', expected: '1' },
          { output: '120' },
        ],
      },
    ],
  },

  {
    id: 8,
    slug: 'exceptions',
    title: 'Обработка ошибок',
    subtitle: 'Исключения, try / except / else / finally, типы ошибок и собственный raise',
    code: '08',
    zone: 'Зона 08 · Защитный контур',
    story: 'В реальном мире пользователи вводят буквы вместо чисел, файлы пропадают, а сеть обрывается. Поставь защитные щиты исключений, чтобы программа не падала!',
    levels: [
      {
        id: 'c8_l1',
        title: 'Что такое исключения: try и except',
        xp: 130,
        visual: {
          kind: 'flow',
          caption: 'Без try ошибка роняет всю программу; с try управление мягко переходит в except',
          branches: [
            { cond: 'try: 100 // x', res: 'если x != 0 → обычный расчёт' },
            { cond: 'except ZeroDivisionError:', res: 'если x == 0 → "Деление на ноль!"' },
          ],
        },
        theory: [
          'Когда происходит ошибка (например, деление на `0`), Python выбрасывает **исключение**. Если его не поймать блоком `try ... except`, программа аварийно завершится.',
        ],
        example: `def to_int(text):
    try:
        return int(text)
    except ValueError:
        return -1

print(to_int("42"))    # 42
print(to_int("oops"))  # -1`,
        task: 'Напиши функцию `safe_div(a, b)`, которая внутри `try` возвращает `a // b`, а при `ZeroDivisionError` возвращает строку `"ERR"`. Выведи `safe_div(20, 4)` и `safe_div(20, 0)`.',
        expectedDisplay: '5\nERR',
        starter: 'def safe_div(a, b):\n    try:\n        return a // b\n    # перехвати ZeroDivisionError и верни "ERR"\n\nprint(safe_div(20, 4))\nprint(safe_div(20, 0))\n',
        hint: 'Добавь ветку except ZeroDivisionError: сразу после try и верни из неё строку "ERR".',
        answer: `def safe_div(a, b):
    try:
        return a // b
    except ZeroDivisionError:
        return "ERR"

print(safe_div(20, 4))
print(safe_div(20, 0))`,
        tests: [
          { call: 'safe_div(15, 3)', expected: '5' },
          { call: 'safe_div(15, 0)', expected: "'ERR'" },
          { output: '5\nERR' },
        ],
      },
      {
        id: 'c8_l2',
        title: 'Полная конструкция: try, except, else, finally',
        xp: 150,
        defaultStdin: '42',
        visual: {
          kind: 'types',
          caption: 'Четыре фазы защищённого блока',
          items: [
            { tag: 'try:', sample: 'Опасный код', desc: 'Пытаемся выполнить операцию' },
            { tag: 'except:', sample: 'Если ошибка', desc: 'Ловим сбой и спасаем программу' },
            { tag: 'else:', sample: 'Если БЕЗ ошибок', desc: 'Работает, только когда try прошёл чисто' },
            { tag: 'finally:', sample: 'ВСЕГДА в конце', desc: 'Закрытие ресурсов при любом исходе' },
          ],
        },
        theory: [
          '`else` срабатывает, если исключения **не было**, а `finally` выполняется **гарантированно всегда** (и после успеха, и после ошибки).',
        ],
        example: `try:
    n = int("10")
except ValueError:
    print("FAIL")
else:
    print("DONE")     # выполнится (ошибки не было)
finally:
    print("CLOSE")    # выполнится всегда`,
        task: 'Считай строку `raw = input()`. В `try` преобразуй `val = int(raw)`. В `except ValueError` напечатай `"BAD"`. В `else` напечатай `f"OK:{val}"`. В `finally` всегда печатай `"END"`.',
        expectedDisplay: 'OK:42\nEND',
        starter: 'raw = input()\ntry:\n    val = int(raw)\nexcept ValueError:\n    print("BAD")\n# допиши else и finally\n',
        hint: 'После блока except добавь ветку else: для вывода успеха и ветку finally: для вывода "END".',
        answer: `raw = input()
try:
    val = int(raw)
except ValueError:
    print("BAD")
else:
    print(f"OK:{val}")
finally:
    print("END")`,
        tests: [
          { input: '42', output: 'OK:42\nEND' },
          { input: 'abc', output: 'BAD\nEND' },
        ],
      },
      {
        id: 'c8_l3',
        title: 'Типы исключений: ValueError, TypeError, KeyError, IndexError',
        xp: 150,
        visual: {
          kind: 'types',
          caption: 'Лови конкретные типы исключений, а не слепой except:',
          items: [
            { tag: 'ValueError', sample: 'int("abc")', desc: 'Тип верный, но значение некорректно' },
            { tag: 'KeyError', sample: 'd["missing"]', desc: 'Ключа нет в словаре' },
            { tag: 'IndexError', sample: 'arr[99]', desc: 'Индекс за пределами списка' },
            { tag: 'TypeError', sample: '"a" + 5', desc: 'Операция над несовместимыми типами' },
          ],
        },
        theory: [
          'Хороший тон в Python — ловить конкретные классы ошибок, чтобы случайно не скрыть опечатку в имени переменной (`NameError`).',
        ],
        example: `def read_item(box, name, pos):
    try:
        return box[name][pos]
    except KeyError:
        return "нет ключа"
    except IndexError:
        return "нет индекса"`,
        task: 'Реализуй функцию `lookup(data, key, idx)`: она берёт список по ключу `data[key]` и возвращает элемент `data[key][idx]`. Если нет ключа (`KeyError`) — верни `"NO_KEY"`, если нет индекса (`IndexError`) — верни `"NO_INDEX"`.',
        expectedDisplay: 'sword\nNO_KEY\nNO_INDEX',
        starter: 'def lookup(data, key, idx):\n    try:\n        return data[key][idx]\n    # перехвати KeyError и IndexError отдельно\n\nstore = {"weapons": ["sword", "bow"]}\nprint(lookup(store, "weapons", 0))\nprint(lookup(store, "potions", 0))\nprint(lookup(store, "weapons", 5))\n',
        hint: 'Добавь два отдельных блока except друг за другом: первый для KeyError, второй для IndexError.',
        answer: `def lookup(data, key, idx):
    try:
        return data[key][idx]
    except KeyError:
        return "NO_KEY"
    except IndexError:
        return "NO_INDEX"

store = {"weapons": ["sword", "bow"]}
print(lookup(store, "weapons", 0))
print(lookup(store, "potions", 0))
print(lookup(store, "weapons", 5))`,
        tests: [
          { output: 'sword\nNO_KEY\nNO_INDEX' },
        ],
      },
      {
        id: 'c8_l4',
        title: 'Выброс ошибок (raise) и собственные исключения',
        xp: 160,
        visual: {
          kind: 'machine',
          caption: 'Собственный класс ошибки наследуется от Exception и выбрасывается через raise',
          input: 'spend_mana(10, 50)',
          fn: 'raise LowManaError("Не хватает маны")',
          output: 'Поймано: LowManaError',
        },
        theory: [
          'Ключевое слово `raise` вручную сигнализирует об ошибке бизнес-логики (например, отрицательная цена или нехватка энергии).',
          'Чтобы создать свой тип ошибки, достаточно объявить `class LowManaError(Exception): pass`.',
        ],
        example: `class EmptyCartError(Exception):
    pass

def pay(items):
    if not items:
        raise EmptyCartError("Корзина пуста")
    return "Оплачено"`,
        task: 'Объяви класс исключения `LowManaError(Exception)`. Напиши функцию `cast(mana, cost)`: если `cost > mana`, выбрось `raise LowManaError("Мало маны")`, иначе верни `mana - cost`. Проверь вызов в `try/except LowManaError as e`.',
        expectedDisplay: '70\nОшибка: Мало маны',
        starter: 'class LowManaError(Exception):\n    pass\n\ndef cast(mana, cost):\n    # если cost > mana, выбрось LowManaError("Мало маны")\n    return mana - cost\n\nprint(cast(100, 30))\ntry:\n    print(cast(20, 50))\nexcept LowManaError as e:\n    print(f"Ошибка: {e}")\n',
        hint: 'Внутри cast() проверь условие cost > mana и в случае истинности вызови raise LowManaError("Мало маны").',
        answer: `class LowManaError(Exception):
    pass

def cast(mana, cost):
    if cost > mana:
        raise LowManaError("Мало маны")
    return mana - cost

print(cast(100, 30))
try:
    print(cast(20, 50))
except LowManaError as e:
    print(f"Ошибка: {e}")`,
        tests: [
          { output: '70\nОшибка: Мало маны' },
          { code: 'assert issubclass(LowManaError, Exception)', label: 'LowManaError наследуется от Exception' },
        ],
      },
    ],
  },

  {
    id: 9,
    slug: 'oop',
    title: 'Основы ООП',
    subtitle: 'Классы, __init__ и self, методы, инкапсуляция, наследование, полиморфизм, dunder и @property',
    code: '09',
    zone: 'Зона 09 · Цитадель архитектуры ООП',
    story: 'В крупных системах данные и функции объединяют в классы и объекты. Построй собственную иерархию боевых юнитов с магическими методами и свойствами!',
    levels: [
      {
        id: 'c9_l1',
        title: 'Классы и объекты',
        xp: 130,
        visual: {
          kind: 'compare',
          caption: 'Класс — это чертёж; объект (экземпляр) — конкретный предмет, созданный по чертежу',
          leftTitle: 'Класс class Droid:',
          leftItems: ['Описание устройства дроида'],
          rightTitle: 'Объекты d1 = Droid(), d2 = Droid()',
          rightItems: ['Два независимых дроида в памяти', 'isinstance(d1, Droid) → True'],
        },
        theory: [
          'Класс объявляется словом `class ИмяКласса:` (в стиле `PascalCase` — с заглавной буквы). Вызов `Droid()` создаёт новый экземпляр.',
        ],
        example: `class Car:
    wheels = 4

my_car = Car()
print(my_car.wheels)            # 4
print(isinstance(my_car, Car))  # True`,
        task: 'Объяви класс `Droid` с атрибутом класса `faction = "KIRO"`. Создай объект `bot = Droid()` и выведи `bot.faction` и `isinstance(bot, Droid)` на двух строках.',
        expectedDisplay: 'KIRO\nTrue',
        starter: 'class Droid:\n    faction = "KIRO"\n\n# Создай объект bot и выведи bot.faction и isinstance(bot, Droid)\n',
        hint: 'Создай экземпляр bot = Droid(), затем в двух print() обратись к атрибуту faction и проверь тип через isinstance().',
        answer: `class Droid:
    faction = "KIRO"

bot = Droid()
print(bot.faction)
print(isinstance(bot, Droid))`,
        tests: [
          { output: 'KIRO\nTrue' },
        ],
      },
      {
        id: 'c9_l2',
        title: 'Конструктор __init__ и self',
        xp: 140,
        visual: {
          kind: 'boxes',
          caption: 'self — ссылка на конкретный создаваемый объект',
          items: [
            { name: 'Hero("Aria", 100)', value: 'self.name = "Aria", self.hp = 100', type: 'obj 1' },
            { name: 'Hero("Max", 150)', value: 'self.name = "Max", self.hp = 150', type: 'obj 2' },
          ],
        },
        theory: [
          'Метод `__init__(self, ...)` запускается автоматически при создании объекта и записывает в `self` его индивидуальные характеристики.',
        ],
        example: `class Pet:
    def __init__(self, nick, age):
        self.nick = nick
        self.age = age

cat = Pet("Barsik", 3)
print(cat.nick, cat.age)   # Barsik 3`,
        task: 'Создай класс `Hero` с `__init__(self, name, hp)`, сохраняющим `self.name` и `self.hp`. Создай героя `h = Hero("Aria", 120)` и выведи `f"{h.name}:{h.hp}"`.',
        expectedDisplay: 'Aria:120',
        starter: 'class Hero:\n    def __init__(self, name, hp):\n        # сохрани name и hp в self\n        pass\n\nh = Hero("Aria", 120)\nprint(f"{h.name}:{h.hp}")\n',
        hint: 'Удали pass и запиши переданные параметры name и hp в атрибуты объекта через self.',
        answer: `class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

h = Hero("Aria", 120)
print(f"{h.name}:{h.hp}")`,
        tests: [
          { output: 'Aria:120' },
          { code: 't = Hero("Test", 50); assert t.name == "Test" and t.hp == 50', label: 'Проверка атрибутов экземпляра' },
        ],
      },
      {
        id: 'c9_l3',
        title: 'Атрибуты и методы объекта',
        xp: 140,
        visual: {
          kind: 'machine',
          caption: 'Методы — это функции внутри класса, умеющие читать и менять состояние self',
          input: 'h.take_damage(35)',
          fn: 'self.hp = max(0, self.hp - dmg)',
          output: 'self.hp → 65',
        },
        theory: [
          'Когда ты вызываешь `h.take_damage(35)`, Python автоматически передаёт `h` первым аргументом `self`!',
        ],
        example: `class Battery:
    def __init__(self, charge):
        self.charge = charge

    def has_power(self):
        return self.charge > 0`,
        task: 'Добавь классу `Hero(name, hp)` метод `take_damage(self, dmg)`, уменьшающий `self.hp` на `dmg` (но не ниже `0`), и метод `is_alive(self)`, возвращающий `self.hp > 0`.',
        expectedDisplay: '65 True\n0 False',
        starter: 'class Hero:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\n    def take_damage(self, dmg):\n        # уменьши self.hp на dmg, но не ниже 0\n        pass\n\n    def is_alive(self):\n        # верни True, если hp > 0\n        pass\n\nh = Hero("Kiro", 100)\nh.take_damage(35)\nprint(h.hp, h.is_alive())\nh.take_damage(90)\nprint(h.hp, h.is_alive())\n',
        hint: 'В методе is_alive верни логическое сравнение self.hp > 0 вместо pass.',
        answer: `class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

    def take_damage(self, dmg):
        self.hp = max(0, self.hp - dmg)

    def is_alive(self):
        return self.hp > 0

h = Hero("Kiro", 100)
h.take_damage(35)
print(h.hp, h.is_alive())
h.take_damage(90)
print(h.hp, h.is_alive())`,
        tests: [
          { output: '65 True\n0 False' },
        ],
      },
      {
        id: 'c9_l4',
        title: 'Инкапсуляция в Python (_protected и __private)',
        xp: 150,
        visual: {
          kind: 'types',
          caption: 'Три уровня доступа по соглашениям Python',
          items: [
            { tag: 'self.name', sample: 'public', desc: 'Открытый атрибут для всех' },
            { tag: 'self._energy', sample: 'protected', desc: 'Одно _ — «внутреннее поле, не трогай снаружи»' },
            { tag: 'self.__pin', sample: 'private', desc: 'Два __ — Python искажает имя (_Vault__pin)' },
          ],
        },
        theory: [
          'В Python инкапсуляция держится на договорённости (`_field`) и механизме name mangling (`__field`), чтобы деньги или баланс меняли только через проверенные методы!',
        ],
        example: `class SafeBox:
    def __init__(self, secret):
        self.__secret = secret

    def reveal(self):
        return self.__secret`,
        task: 'В классе `Wallet` баланс хранится в приватном `self.__coins = 0`. Реализуй `deposit(self, amount)` (прибавляет, только если `amount > 0`) и `get_balance(self)` (возвращает `self.__coins`).',
        expectedDisplay: '150',
        starter: 'class Wallet:\n    def __init__(self):\n        self.__coins = 0\n\n    def deposit(self, amount):\n        # прибавь amount к self.__coins, если amount > 0\n        pass\n\n    def get_balance(self):\n        # верни приватный баланс\n        pass\n\nw = Wallet()\nw.deposit(150)\nw.deposit(-50)\nprint(w.get_balance())\n',
        hint: 'Метод get_balance должен просто вернуть приватный атрибут self.__coins.',
        answer: `class Wallet:
    def __init__(self):
        self.__coins = 0

    def deposit(self, amount):
        if amount > 0:
            self.__coins += amount

    def get_balance(self):
        return self.__coins

w = Wallet()
w.deposit(150)
w.deposit(-50)
print(w.get_balance())`,
        tests: [
          { output: '150' },
        ],
      },
      {
        id: 'c9_l5',
        title: 'Наследование и super()',
        xp: 150,
        visual: {
          kind: 'pipeline',
          caption: 'Наследник берёт всё от родителя и дополняет своими возможностями',
          steps: ['Unit(name, hp)', 'super().__init__(...)', 'Mage(name, hp, mana)', '+ cast_spell()'],
        },
        theory: [
          '`class Mage(Unit):` наследует все методы `Unit`. А `super().__init__(name, hp)` вызывает инициализатор родителя, чтобы не дублировать код!',
        ],
        example: `class Animal:
    def __init__(self, name):
        self.name = name

class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)
        self.breed = breed`,
        task: 'От базового `Unit(name, hp)` унаследуй класс `Mage(name, hp, mana)`: вызови `super().__init__(name, hp)`, сохрани `self.mana = mana` и добавь метод `info(self)` → `f"{self.name}:{self.hp}:{self.mana}"`.',
        expectedDisplay: 'Merlin:80:200',
        starter: 'class Unit:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\nclass Mage(Unit):\n    def __init__(self, name, hp, mana):\n        # вызови super().__init__ и сохрани self.mana\n        pass\n\n    def info(self):\n        return f"{self.name}:{self.hp}:{self.mana}"\n\nm = Mage("Merlin", 80, 200)\nprint(m.info())\n',
        hint: 'В __init__ класса Mage сначала передай name и hp в super().__init__(...), а следующей строкой запиши self.mana = mana.',
        answer: `class Unit:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

class Mage(Unit):
    def __init__(self, name, hp, mana):
        super().__init__(name, hp)
        self.mana = mana

    def info(self):
        return f"{self.name}:{self.hp}:{self.mana}"

m = Mage("Merlin", 80, 200)
print(m.info())`,
        tests: [
          { output: 'Merlin:80:200' },
          { code: 'assert issubclass(Mage, Unit)', label: 'Mage наследуется от Unit' },
        ],
      },
      {
        id: 'c9_l6',
        title: 'Полиморфизм (единый интерфейс)',
        xp: 150,
        visual: {
          kind: 'boxes',
          caption: 'Один и тот же вызов unit.attack() работает по-своему у каждого класса',
          items: [
            { name: 'Warrior.attack()', value: '"Удар мечом!"', type: 'class 1' },
            { name: 'Archer.attack()', value: '"Выстрел из лука!"', type: 'class 2' },
          ],
        },
        theory: [
          '**Полиморфизм** позволяет обрабатывать разные типы объектов одинаково: цикл просто вызывает `u.attack()`, не задумываясь, кто перед ним — воин или лучник.',
        ],
        example: `class Cat:
    def sound(self):
        return "Meow"

class Duck:
    def sound(self):
        return "Quack"

for pet in [Cat(), Duck()]:
    print(pet.sound())`,
        task: 'Создай классы `Warrior` и `Archer`. У каждого должен быть метод `attack(self)`, возвращающий `"Меч"` у `Warrior` и `"Лук"` у `Archer`. Пройдись циклом по `[Warrior(), Archer()]` и напечатай результат `u.attack()`.',
        expectedDisplay: 'Меч\nЛук',
        starter: 'class Warrior:\n    def attack(self):\n        return "Меч"\n\nclass Archer:\n    # добавь метод attack\n    pass\n\nfor u in [Warrior(), Archer()]:\n    print(u.attack())\n',
        hint: 'По аналогии с классом Warrior объяви в Archer метод attack(self) и верни строку "Лук".',
        answer: `class Warrior:
    def attack(self):
        return "Меч"

class Archer:
    def attack(self):
        return "Лук"

for u in [Warrior(), Archer()]:
    print(u.attack())`,
        tests: [
          { output: 'Меч\nЛук' },
        ],
      },
      {
        id: 'c9_l7',
        title: 'Магические методы: __str__, __repr__, __len__',
        xp: 160,
        visual: {
          kind: 'types',
          caption: 'Dunder-методы учат твои объекты работать со встроенными функциями Python',
          items: [
            { tag: '__str__(self)', sample: 'print(obj)', desc: 'Красивая строка для пользователя' },
            { tag: '__repr__(self)', sample: 'repr(obj)', desc: 'Строка для разработчика и отладки' },
            { tag: '__len__(self)', sample: 'len(obj)', desc: 'Позволяет вызывать len() на объекте' },
          ],
        },
        theory: [
          'Магические (dunder — double underscore) методы связывают твои классы с синтаксисом языка: `print(squad)` ищет `__str__`, а `len(squad)` вызывает `__len__`!',
        ],
        example: `class Playlist:
    def __init__(self, tracks):
        self.tracks = tracks

    def __len__(self):
        return len(self.tracks)

    def __str__(self):
        return f"Треков: {len(self)}"`,
        task: 'В классе `Squad(members)` реализуй `__len__(self)` (количество участников) и `__str__(self)` → `f"Отряд ({len(self)} чел.)"`. Проверь `print(s)` и `print(len(s))`.',
        expectedDisplay: 'Отряд (3 чел.)\n3',
        starter: 'class Squad:\n    def __init__(self, members):\n        self.members = members\n\n    def __len__(self):\n        return len(self.members)\n\n    def __str__(self):\n        # верни строку "Отряд (N чел.)"\n        pass\n\ns = Squad(["Aria", "Max", "Leo"])\nprint(s)\nprint(len(s))\n',
        hint: 'Внутри __str__ можно сразу использовать len(self), потому что __len__ уже реализован выше.',
        answer: `class Squad:
    def __init__(self, members):
        self.members = members

    def __len__(self):
        return len(self.members)

    def __str__(self):
        return f"Отряд ({len(self)} чел.)"

s = Squad(["Aria", "Max", "Leo"])
print(s)
print(len(s))`,
        tests: [
          { output: 'Отряд (3 чел.)\n3' },
        ],
      },
      {
        id: 'c9_l8',
        title: 'Свойства (@property)',
        xp: 160,
        visual: {
          kind: 'machine',
          caption: '@property выглядит снаружи как обычный атрибут, но внутри выполняет проверку!',
          input: 'r.celsius = 25',
          fn: '@property def kelvin(self):',
          output: 'r.kelvin → 298',
        },
        theory: [
          'Декоратор `@property` превращает метод в вычисляемый атрибут: мы пишем `reactor.kelvin` без скобок `()`, а под капотом вызывается функция!',
        ],
        example: `class Box:
    def __init__(self, side):
        self.side = side

    @property
    def area(self):
        return self.side * self.side

b = Box(5)
print(b.area)   # 25 (вызывается без скобок)`,
        task: 'В классе `Reactor(celsius)` добавь свойство `@property def kelvin(self)`, которое возвращает `self.celsius + 273`. Проверь для `Reactor(27)` → `300`.',
        expectedDisplay: '300',
        starter: 'class Reactor:\n    def __init__(self, celsius):\n        self.celsius = celsius\n\n    @property\n    def kelvin(self):\n        # верни температуру в Кельвинах\n        pass\n\nr = Reactor(27)\nprint(r.kelvin)\n',
        hint: 'Замени pass на return с суммой self.celsius и числа 273.',
        answer: `class Reactor:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def kelvin(self):
        return self.celsius + 273

r = Reactor(27)
print(r.kelvin)`,
        tests: [
          { output: '300' },
          { code: 'assert Reactor(0).kelvin == 273', label: 'Свойство kelvin работает без скобок' },
        ],
      },
    ],
  },

  {
    id: 10,
    slug: 'advanced',
    title: 'Продвинутые темы Python',
    subtitle: 'Генераторы yield, замыкания, декораторы, with, распаковка, type hints, collections и re',
    code: '10',
    zone: 'Зона 10 · Вершина Мастера Python',
    story: 'Финальный рубеж Арены! Здесь собраны инструменты уровня Middle/Senior, которые делают код на Python по-настоящему элегантным, быстрым и выразительным.',
    levels: [
      {
        id: 'c10_l1',
        title: 'Итераторы и генераторы (yield)',
        xp: 170,
        visual: {
          kind: 'pipeline',
          caption: 'yield выдаёт значения по одному «лениво», не тратя память на гигантский список',
          steps: ['countdown(3)', 'yield 3 (пауза)', 'yield 2 (пауза)', 'yield 1 (пауза)', 'StopIteration'],
        },
        theory: [
          'Если внутри функции есть `yield`, она становится **генератором**. При каждом шаге цикла она отдаёт одно значение, «замораживает» своё состояние и продолжает ровно с того же места на следующем шаге!',
        ],
        example: `def up_to(limit):
    cur = 1
    while cur <= limit:
        yield cur
        cur += 1

print(list(up_to(3)))   # [1, 2, 3]`,
        task: 'Напиши генератор `countdown(n)`, который через `yield` отдаёт числа от `n` вниз до `1`. Выведи `list(countdown(4))`.',
        expectedDisplay: '[4, 3, 2, 1]',
        starter: 'def countdown(n):\n    while n >= 1:\n        # отдай n через yield и уменьши n на 1\n        pass\n\nprint(list(countdown(4)))\n',
        hint: 'Внутри цикла while сначала отдай текущее n ключевым словом yield, а следующей строкой уменьши n на 1.',
        answer: `def countdown(n):
    while n >= 1:
        yield n
        n -= 1

print(list(countdown(4)))`,
        tests: [
          { call: 'list(countdown(5))', expected: '[5, 4, 3, 2, 1]' },
          { output: '[4, 3, 2, 1]' },
        ],
      },
      {
        id: 'c10_l2',
        title: 'Замыкания (Closures и nonlocal)',
        xp: 170,
        visual: {
          kind: 'boxes',
          caption: 'Внутренняя функция «запоминает» переменные внешней функции даже после её завершения',
          items: [
            { name: 'c = make_counter()', value: 'помнит свой count = 0', type: 'closure' },
            { name: 'c() → 1, c() → 2', value: 'nonlocal count обновляет счётчик', type: 'state' },
          ],
        },
        theory: [
          '**Замыкание** — это внутренняя функция, которая хранит ссылку на переменные внешней области видимости. Ключевое слово `nonlocal` позволяет изменять такую переменную.',
        ],
        example: `def make_adder(base):
    total = base
    def add(x):
        nonlocal total
        total += x
        return total
    return add`,
        task: 'Реализуй фабрику `make_counter(start=0)`: она создаёт `count = start` и возвращает функцию `step()`, которая увеличивает `count` на 1 (`nonlocal count`) и возвращает его.',
        expectedDisplay: '11\n12',
        starter: 'def make_counter(start=0):\n    count = start\n    def step():\n        # объяви nonlocal count, увеличь на 1 и верни\n        pass\n    return step\n\nc = make_counter(10)\nprint(c())\nprint(c())\n',
        hint: 'Первой строкой внутри step() разреши изменение внешней переменной через nonlocal count, затем прибавь 1 и верни count.',
        answer: `def make_counter(start=0):
    count = start
    def step():
        nonlocal count
        count += 1
        return count
    return step

c = make_counter(10)
print(c())
print(c())`,
        tests: [
          { output: '11\n12' },
          { code: 'fn = make_counter(0); assert fn() == 1 and fn() == 2', label: 'Замыкание хранит состояние' },
        ],
      },
      {
        id: 'c10_l3',
        title: 'Декораторы (базово: @decorator)',
        xp: 180,
        visual: {
          kind: 'pipeline',
          caption: 'Декоратор оборачивает функцию дополнительным поведением без изменения её кода',
          steps: ['@shout', 'wrapper(*args)', 'fn() → "victory"', '.upper() + "!"', '"VICTORY!"'],
        },
        theory: [
          'Декоратор — это функция, которая принимает функцию `fn` и возвращает новую функцию-обёртку `wrapper`. Запись `@shout` над `def greet():` эквивалентна `greet = shout(greet)`.',
        ],
        example: `def bracket(fn):
    def wrapper(*args, **kwargs):
        return "[" + fn(*args, **kwargs) + "]"
    return wrapper

@bracket
def title():
    return "OK"

print(title())   # [OK]`,
        task: 'Напиши декоратор `shout(fn)`, который переводит строковый результат функции `fn(*args, **kwargs)` в верхний регистр и добавляет `"!"` в конец.',
        expectedDisplay: 'HELLO, ARENA!',
        starter: 'def shout(fn):\n    def wrapper(*args, **kwargs):\n        # вызови fn, переведи в upper() и добавь "!"\n        pass\n    return wrapper\n\n@shout\ndef greet(name):\n    return f"hello, {name}"\n\nprint(greet("arena"))\n',
        hint: 'Внутри wrapper сохрани результат вызова fn(*args, **kwargs), примени к нему .upper() и приклей "!" в конец.',
        answer: `def shout(fn):
    def wrapper(*args, **kwargs):
        res = fn(*args, **kwargs)
        return res.upper() + "!"
    return wrapper

@shout
def greet(name):
    return f"hello, {name}"

print(greet("arena"))`,
        tests: [
          { output: 'HELLO, ARENA!' },
          { call: 'greet("kiro")', expected: "'HELLO, KIRO!'" },
        ],
      },
      {
        id: 'c10_l4',
        title: 'Контекстные менеджеры (with)',
        xp: 170,
        visual: {
          kind: 'pipeline',
          caption: 'Блок with гарантирует вызов __exit__ даже при ошибке внутри блока!',
          steps: ['with Tag("b"):', '__enter__() → "<b>"', 'тело блока → "KIRO"', '__exit__() → "</b>"'],
        },
        theory: [
          'Конструкция `with open(...) as f:` сама закрывает файл. Любой класс с методами `__enter__` (вход в блок) и `__exit__` (выход из блока) работает с `with`!',
        ],
        example: `class Section:
    def __enter__(self):
        print("START")
        return self

    def __exit__(self, exc_type, exc_val, tb):
        print("FINISH")

with Section():
    print("WORK")`,
        task: 'Класс `Tag(name)` при входе в `with` печатает `f"<{self.name}>"`, а при выходе в `__exit__` печатает `f"</{self.name}>"`. Оберни `print("ARENA")` в `with Tag("div"):`.',
        expectedDisplay: '<div>\nARENA\n</div>',
        starter: 'class Tag:\n    def __init__(self, name):\n        self.name = name\n\n    def __enter__(self):\n        print(f"<{self.name}>")\n        return self\n\n    def __exit__(self, exc_type, exc_val, tb):\n        print(f"</{self.name}>")\n\n# Оберни print("ARENA") в with Tag("div"):\n',
        hint: 'Открой контекстный менеджер конструкцией with Tag("div"): и с отступом 4 пробела вызови print("ARENA").',
        answer: `class Tag:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print(f"<{self.name}>")
        return self

    def __exit__(self, exc_type, exc_val, tb):
        print(f"</{self.name}>")

with Tag("div"):
    print("ARENA")`,
        tests: [
          { output: '<div>\nARENA\n</div>' },
        ],
      },
      {
        id: 'c10_l5',
        title: 'Распаковка коллекций (* и **)',
        xp: 160,
        visual: {
          kind: 'boxes',
          caption: 'Звёздочки распаковывают списки и сливают словари в одну строку',
          items: [
            { name: 'first, *mid, last = [1,2,3,4]', value: 'first=1, mid=[2, 3], last=4', type: '*' },
            { name: '{**d1, **d2}', value: 'объединённый словарь', type: '**' },
          ],
        },
        theory: [
          '`first, *middle, last = scores` забирает края, а всю середину кладёт в список `middle`.',
          'А `{**defaults, **custom}` элегантно сливает два словаря, перезаписывая совпавшие ключи.',
        ],
        example: `head, *body, tail = [10, 20, 30, 40]
print(head, body, tail)     # 10 [20, 30] 40

cfg = {**{"mode": "a"}, **{"mode": "b", "v": 2}}
print(cfg["mode"])          # b`,
        task: 'Из списка `ranks = ["S", "A", "B", "C", "D"]` распакуй первый в `top`, последний в `low`, а остальные в `rest`. Слей словари `base = {"hp": 100, "mp": 50}` и `patch = {"mp": 90}` в `final`. Выведи `top, rest, low` и `final["mp"]`.',
        expectedDisplay: "S ['A', 'B', 'C'] D\n90",
        starter: 'ranks = ["S", "A", "B", "C", "D"]\n# Распакуй ranks в top, *rest, low\n\nbase = {"hp": 100, "mp": 50}\npatch = {"mp": 90}\n# Слей base и patch в final\n\nprint(top, rest, low)\nprint(final["mp"])\n',
        hint: 'Для слияния двух словарей в один новый используй фигурные скобки и двойную звёздочку ** перед каждым словарём.',
        answer: `ranks = ["S", "A", "B", "C", "D"]
top, *rest, low = ranks

base = {"hp": 100, "mp": 50}
patch = {"mp": 90}
final = {**base, **patch}

print(top, rest, low)
print(final["mp"])`,
        tests: [
          { output: "S ['A', 'B', 'C'] D\n90" },
        ],
      },
      {
        id: 'c10_l6',
        title: 'Аннотации типов (Type Hints)',
        xp: 160,
        visual: {
          kind: 'machine',
          caption: 'Подсказки типов делают код самодокументируемым и помогают IDE ловить баги',
          input: 'scores: list[int]',
          fn: 'def average(scores: list[int]) -> float:',
          output: 'float (среднее)',
        },
        theory: [
          'В современном Python 3.10+ принято указывать типы параметров и возвращаемого значения: `def add(a: int, b: int) -> int:`. Сами аннотации хранятся в `fn.__annotations__`.',
        ],
        example: `def join_pair(a: str, b: str) -> str:
    return a + b

print(join_pair.__annotations__["return"])   # <class 'str'>`,
        task: 'Напиши функцию с аннотациями типов `def repeat_word(word: str, times: int) -> str:`, возвращающую `word * times`. Выведи `repeat_word("Py", 3)` и наличие ключа `"return"` в `repeat_word.__annotations__`.',
        expectedDisplay: 'PyPyPy\nTrue',
        starter: 'def repeat_word(word: str, times: int) -> str:\n    # верни word * times\n    pass\n\nprint(repeat_word("Py", 3))\nprint("return" in repeat_word.__annotations__)\n',
        hint: 'Сигнатура с аннотациями уже готова — осталось вернуть произведение строки word на число times.',
        answer: `def repeat_word(word: str, times: int) -> str:
    return word * times

print(repeat_word("Py", 3))
print("return" in repeat_word.__annotations__)`,
        tests: [
          { output: 'PyPyPy\nTrue' },
          { code: 'assert repeat_word.__annotations__.get("return") is str', label: 'Аннотация возвращаемого типа str задана' },
        ],
      },
      {
        id: 'c10_l7',
        title: 'Модуль collections: Counter, defaultdict, namedtuple, deque',
        xp: 180,
        visual: {
          kind: 'types',
          caption: 'Спецколлекции стандартной библиотеки для собеседований и продакшена',
          items: [
            { tag: 'Counter', sample: 'Частоты за O(n)', desc: 'Мгновенно считает элементы и даёт .most_common()' },
            { tag: 'defaultdict', sample: 'Автозначение', desc: 'Сам создаёт пустой list/int для нового ключа' },
            { tag: 'namedtuple', sample: 'Лёгкий класс', desc: 'Кортеж с обращением по имени p.x, p.y' },
            { tag: 'deque', sample: 'Двусторонняя очередь', desc: 'popleft() и appendleft() за O(1)' },
          ],
        },
        theory: [
          'Модуль `collections` спасает от рутины на алгоритмических собеседованиях: `Counter` считает частоты одной строкой, а `deque` мгновенно добавляет и удаляет элементы с обоих концов.',
        ],
        example: `from collections import Counter, deque

best = Counter("banana").most_common(1)[0]   # ('a', 3)
queue = deque(["b", "c"])
queue.appendleft("a")                        # deque(['a', 'b', 'c'])
print(best, list(queue))`,
        task: 'С помощью `Counter` найди самый частый символ в строке `"abracadabra"` (`most_common(1)[0]`), а с помощью `deque([2, 3])` добавь `1` слева (`appendleft(1)`) и выведи оба результата.',
        expectedDisplay: "('a', 5)\n[1, 2, 3]",
        starter: 'from collections import Counter, deque\n\ntop_char = Counter("abracadabra").most_common(1)[0]\nq = deque([2, 3])\n# добавь 1 слева в q\n\nprint(top_char)\nprint(list(q))\n',
        hint: 'Вызови у очереди q метод добавления в начало (левый край) с аргументом 1.',
        answer: `from collections import Counter, deque

top_char = Counter("abracadabra").most_common(1)[0]
q = deque([2, 3])
q.appendleft(1)

print(top_char)
print(list(q))`,
        tests: [
          { output: "('a', 5)\n[1, 2, 3]" },
        ],
      },
      {
        id: 'c10_l8',
        title: 'Финальный босс: Регулярные выражения (re)',
        xp: 220,
        visual: {
          kind: 'machine',
          caption: 'Модуль re находит и извлекает сложные шаблоны из любого текста за миллисекунды',
          input: '"Заказ #42 на 1500 монет и #7 на 300"',
          fn: 're.findall(r"\\d+", text)',
          output: '["42", "1500", "7", "300"]',
        },
        theory: [
          'Регулярные выражения (`import re`) — супероружие для парсинга логов и данных:\n• `\\d+` — одна или более цифр\n• `re.findall(pattern, text)` — находит все совпадения в список строк\n• `re.sub(pattern, repl, text)` — заменяет все совпадения по шаблону.',
        ],
        example: `import re

msg = "Уровень 4, опыт 120, монет 35"
found = re.findall(r"\\d+", msg)          # ['4', '120', '35']
total = sum(int(x) for x in found)        # 159
print(total)`,
        task: 'Финальное испытание Арены! Из лога `log = "Boss HP: 450, Shield: 120, Bonus: 30"` извлеки все числа через `re.findall(r"\\d+", log)`, преврати их в `int` и выведи их сумму.',
        expectedDisplay: '600',
        starter: 'import re\n\nlog = "Boss HP: 450, Shield: 120, Bonus: 30"\nnums = re.findall(r"\\d+", log)\n# Преврати найденные строки в int и выведи их сумму\n',
        hint: 'Список nums состоит из строк. Преобразуй каждый элемент в int через генератор внутри функции sum() и выведи результат.',
        answer: `import re

log = "Boss HP: 450, Shield: 120, Bonus: 30"
nums = re.findall(r"\\d+", log)
print(sum(int(x) for x in nums))`,
        tests: [
          { output: '600' },
        ],
      },
    ],
  },
]
