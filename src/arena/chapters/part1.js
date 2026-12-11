// Главы 1–5 Python Arena: с абсолютного нуля до коллекций и comprehensions.

export const CHAPTERS_PART1 = [
  {
    id: 1,
    slug: 'syntax',
    title: 'Базовый синтаксис',
    subtitle: 'Переменные, типы данных, type(), преобразования, input(), f-строки и None',
    code: '01',
    zone: 'Зона 01 · Фундамент кода',
    story: 'Добро пожаловать на первый рубеж Арены! Здесь ты научишься хранить данные в памяти компьютера, различать их типы, общаться с пользователем через ввод и красиво форматировать ответы.',
    levels: [
      {
        id: 'c1_l1',
        title: 'Переменные и присваивание',
        xp: 100,
        visual: {
          kind: 'boxes',
          caption: 'Переменная — это именная ячейка в памяти, внутри которой лежит значение',
          items: [
            { name: 'hero', value: '"Kiro"', type: 'str' },
            { name: 'energy', value: '100', type: 'int' },
          ],
        },
        theory: [
          'Представь память компьютера как стеллаж с коробками. Чтобы не забыть, что где лежит, мы клеим на коробку этикетку — **имя переменной**.',
          'Знак `=` в Python означает не «равно», а **«положи значение справа в переменную слева»**. Чтобы вывести содержимое на экран, передай имя переменной в `print(...)`.',
        ],
        example: `city = "Almaty"   # кладём строку в переменную city
year = 2026       # кладём число в переменную year
print(city)       # Almaty
print(year)       # 2026`,
        task: 'Создай переменную `hero` со значением `"Kiro"` и переменную `energy` со значением `100`. Выведи их на отдельных строках через `print()`.',
        expectedDisplay: 'Kiro\n100',
        starter: '# Создай переменные hero и energy и выведи их на экран\n',
        hint: 'Создай вторую переменную energy с числом 100 без кавычек и вызови print() отдельно для каждой переменной.',
        answer: `hero = "Kiro"
energy = 100
print(hero)
print(energy)`,
        tests: [
          { output: 'Kiro\n100' },
          { code: 'assert "hero" in globals() and hero == "Kiro", "Переменная hero должна быть равна \'Kiro\'"\nassert "energy" in globals() and energy == 100, "Переменная energy должна быть равна 100"', label: 'Проверка переменных hero и energy' },
        ],
      },
      {
        id: 'c1_l2',
        title: 'Основные типы данных',
        xp: 100,
        visual: {
          kind: 'types',
          caption: 'Четыре базовых кирпичика данных в Python',
          items: [
            { tag: 'int', sample: '42', desc: 'Целое число' },
            { tag: 'float', sample: '3.14', desc: 'Дробное число (через точку)' },
            { tag: 'str', sample: '"Привет"', desc: 'Строка (текст в кавычках)' },
            { tag: 'bool', sample: 'True / False', desc: 'Истина или Ложь' },
          ],
        },
        theory: [
          'Python сам понимает, какого типа данные ты положил в переменную:',
          '• `int` — целые числа (`10`, `-5`, `0`).\n• `float` — дробные числа с точкой (`9.5`, `3.14`).\n• `str` — текст в кавычках (`"Arena"`).\n• `bool` — логический переключатель: `True` (да) или `False` (нет) с большой буквы.',
        ],
        example: `age = 18          # int (целое число)
rating = 4.8      # float (дробное через точку)
nick = "Player"   # str (текст в кавычках)
online = False    # bool (с заглавной буквы)
print(age, rating, nick, online)  # 18 4.8 Player False`,
        task: 'Создай 4 переменные: `level = 1` (int), `speed = 2.5` (float), `rank = "Novice"` (str) и `is_ready = True` (bool). Выведи все четыре в одной строке через `print(level, speed, rank, is_ready)`.',
        expectedDisplay: '1 2.5 Novice True',
        starter: '# Создай 4 переменные (level, speed, rank, is_ready) и выведи их через пробел\n',
        hint: 'Не забудь: дробное число пишется через точку, строка — в кавычках, а True — с заглавной буквы. Передай все 4 имени в print() через запятую.',
        answer: `level = 1
speed = 2.5
rank = "Novice"
is_ready = True
print(level, speed, rank, is_ready)`,
        tests: [
          { output: '1 2.5 Novice True' },
          { code: 'assert isinstance(level, int) and isinstance(speed, float) and isinstance(rank, str) and isinstance(is_ready, bool), "Проверь типы всех четырёх переменных"', label: 'Проверка типов данных' },
        ],
      },
      {
        id: 'c1_l3',
        title: 'Правила именования переменных',
        xp: 100,
        visual: {
          kind: 'compare',
          caption: 'В Python принят стиль snake_case: маленькие буквы и подчёркивания',
          leftTitle: 'Правильно',
          leftItems: ['player_score = 50', 'max_hp_2 = 120', '_secret = "key"'],
          rightTitle: 'Ошибка SyntaxError',
          rightItems: ['2player = 50  # с цифры нельзя', 'max-hp = 120  # дефис — это минус', 'player score = 1  # пробел нельзя'],
        },
        theory: [
          'Имя переменной может состоять только из букв, цифр и символа `_`, причём **начинаться с цифры оно не может**.',
          'Регистр важен: `score` и `Score` — разные переменные. В мире Python стандарт — `snake_case` (слова через нижнее подчёркивание).',
        ],
        example: `team_size = 5       # можно: буквы и _
round_2 = "Final"   # можно: цифра не в начале
print(team_size, round_2)  # 5 Final`,
        task: 'В стартовом коде есть переменные `first_place` и `user_name`. Добавь валидную переменную в стиле `snake_case` с именем `total_xp` и значением `250`, затем выведи все три значения через пробел.',
        expectedDisplay: '1 Alex 250',
        starter: '# Исправь имена переменных по правилам Python:\nfirst_place = 1\nuser_name = "Alex"\n# добавь переменную total_xp со значением 250 и выведи все три\n',
        hint: 'Используй нижнее подчёркивание между словами в имени третьей переменной и выведи все три через запятую в одном print().',
        answer: `first_place = 1
user_name = "Alex"
total_xp = 250
print(first_place, user_name, total_xp)`,
        tests: [
          { output: '1 Alex 250' },
          { code: 'assert first_place == 1 and user_name == "Alex" and total_xp == 250', label: 'Проверка snake_case имён' },
        ],
      },
      {
        id: 'c1_l4',
        title: 'Функция type()',
        xp: 100,
        visual: {
          kind: 'machine',
          caption: 'Сканер type() заглядывает внутрь значения и возвращает его класс',
          input: '"777"',
          fn: 'type(x)',
          output: "<class 'str'>",
        },
        theory: [
          'Иногда значение выглядит обманчиво: `"777"` в кавычках — это текст, а не число `777`!',
          'Встроенная функция `type(x)` работает как рентген и показывает настоящий тип объекта.',
        ],
        example: `num = 10
text = "10"
print(type(num))    # <class 'int'>
print(type(text))   # <class 'str'>`,
        task: 'Даны переменные `a = 42`, `b = "42"` и `c = 42.0`. Выведи результат `type(...)` для каждой из них на отдельной строке.',
        expectedDisplay: "<class 'int'>\n<class 'str'>\n<class 'float'>",
        starter: 'a = 42\nb = "42"\nc = 42.0\n\n# Выведи type() для a, b и c\n',
        hint: 'Вызови print() три раза подряд, передавая внутрь вызов type(...) для каждой переменной.',
        answer: `a = 42
b = "42"
c = 42.0

print(type(a))
print(type(b))
print(type(c))`,
        tests: [
          { output: "<class 'int'>\n<class 'str'>\n<class 'float'>" },
        ],
      },
      {
        id: 'c1_l5',
        title: 'Преобразование типов: int(), str(), float()',
        xp: 110,
        visual: {
          kind: 'pipeline',
          caption: 'Конвертация превращает строку с цифрами в настоящее число для расчётов',
          steps: ['"150" (str)', 'int("150")', '150 + 50', '200 (int)'],
        },
        theory: [
          'В Python нельзя сложить строку и число напрямую: `"150" + 50` вызовет ошибку `TypeError`.',
          'Функции-конвертеры меняют тип:\n• `int("150")` → целое число `150`\n• `float("2.5")` → дробное `2.5`\n• `str(200)` → строка `"200"`',
        ],
        example: `price_str = "80"
coef_str = "2.5"
total = int(price_str) * float(coef_str)
print(total)                 # 200.0

points = 50
label = "Очки: " + str(points)
print(label)                 # Очки: 50`,
        task: 'Даны строки `bonus_text = "150"` и `mult_text = "1.5"`. Преобразуй первую в `int`, умножь на вторую (преобразованную во `float`), а также выведи строку `"XP: "` + `str(200)` на второй строке.',
        expectedDisplay: '225.0\nXP: 200',
        starter: 'bonus_text = "150"\nmult_text = "1.5"\n\n# 1) Выведи int(bonus_text) * float(mult_text)\n# 2) Выведи "XP: " + str(200)\n',
        hint: 'Для первой строки оберни первую переменную в int(), а вторую во float() и перемножь их. Для второй — склей текст с числом, переведённым в строку через str().',
        answer: `bonus_text = "150"
mult_text = "1.5"

print(int(bonus_text) * float(mult_text))
print("XP: " + str(200))`,
        tests: [
          { output: '225.0\nXP: 200' },
        ],
      },
      {
        id: 'c1_l6',
        title: 'Ввод с клавиатуры: input()',
        xp: 120,
        defaultStdin: 'Мария\n20',
        visual: {
          kind: 'machine',
          caption: 'input() всегда возвращает строку (str)! Для математики оборачивай в int()',
          input: 'Ввод: 20',
          fn: 'int(input()) + 5',
          output: '25',
        },
        theory: [
          'Функция `input()` считывает одну строку ввода пользователя и **всегда возвращает `str`**.',
          'Если пользователь вводит число, сразу оборачивай ввод в `int(input())`, иначе при сложении с числом возникнет ошибка.',
        ],
        example: `city = input()           # берём строку, например "Москва"
temp = int(input())      # берём строку "10" и сразу делаем число 10
print(city)              # Москва
print(temp + 5)          # 15`,
        task: 'Считай двумя вызовами `input()` имя игрока и его текущий уровень (целое число). Выведи имя на первой строке, а на второй — уровень, увеличенный на `1`.',
        expectedDisplay: 'Мария\n21',
        starter: 'name = input()\n# Считай уровень, преврати в int и выведи name и level + 1\n',
        hint: 'Прочитай второе значение через input() и сразу оберни его в int(), чтобы к нему можно было прибавить 1.',
        answer: `name = input()
level = int(input())
print(name)
print(level + 1)`,
        tests: [
          { input: 'Мария\n20', output: 'Мария\n21' },
          { input: 'Кирилл\n99', output: 'Кирилл\n100' },
        ],
      },
      {
        id: 'c1_l7',
        title: 'Форматирование вывода: f-строки',
        xp: 120,
        defaultStdin: 'Artem\n5',
        visual: {
          kind: 'boxes',
          caption: 'Буква f перед кавычками позволяет вставлять выражения прямо в {фигурные скобки}',
          items: [
            { name: 'f"Игрок {user}"', value: '"Игрок Artem"', type: 'f-str' },
            { name: 'f"Очки: {lvl * 100}"', value: '"Очки: 500"', type: 'f-str' },
          ],
        },
        theory: [
          'Склеивать строки плюсами неудобно. В современном Python используют **f-строки**: поставь букву `f` перед кавычкой, и внутри `{...}` можно писать любые переменные и формулы!',
        ],
        example: `pilot = "Alex"
rank = 3
msg = f"Пилот {pilot}, ранг {rank}, бонус {rank * 10}"
print(msg)  # Пилот Alex, ранг 3, бонус 30`,
        task: 'Считай `name = input()` и `lvl = int(input())`. С помощью f-строки выведи фразу: `Герой <name> достиг уровня <lvl> (очки: <lvl * 100>)`.',
        expectedDisplay: 'Герой Artem достиг уровня 5 (очки: 500)',
        starter: 'name = input()\nlvl = int(input())\n# Выведи f-строку по шаблону\n',
        hint: 'Поставь букву f прямо перед открывающей кавычкой, а переменные и выражение lvl * 100 заключи в фигурные скобки {}.',
        answer: `name = input()
lvl = int(input())
print(f"Герой {name} достиг уровня {lvl} (очки: {lvl * 100})")`,
        tests: [
          { input: 'Artem\n5', output: 'Герой Artem достиг уровня 5 (очки: 500)' },
          { input: 'Kiro\n12', output: 'Герой Kiro достиг уровня 12 (очки: 1200)' },
        ],
      },
      {
        id: 'c1_l8',
        title: 'None и его смысл',
        xp: 120,
        visual: {
          kind: 'compare',
          caption: 'None — это специальный объект «пустота / отсутствие значения»',
          leftTitle: 'Значение есть (даже 0 или "")',
          leftItems: ['score = 0      # число ноль', 'nick = ""      # пустая строка'],
          rightTitle: 'Значения ещё нет',
          rightItems: ['guild = None   # гильдия не выбрана', 'guild is None  # → True'],
        },
        theory: [
          '`None` — особый объект в Python, означающий **«ничего / значение отсутствует»**. Это не `0` и не пустая строка `""`.',
          'Проверять переменную на `None` принято оператором `is`: `x is None` или `x is not None`.',
        ],
        example: `winner = None
print(winner)          # None
print(type(winner))    # <class 'NoneType'>
print(winner is None)  # True`,
        task: 'Создай переменную `clan = None`. На первой строке выведи саму переменную `clan`, на второй — её `type(clan)`, а на третьей — результат проверки `clan is None`.',
        expectedDisplay: "None\n<class 'NoneType'>\nTrue",
        starter: 'clan = None\n# Выведи clan, type(clan) и clan is None\n',
        hint: 'Сделай три отдельных вызова print(): сначала сама переменная, затем её тип через type(), затем сравнение через оператор is.',
        answer: `clan = None
print(clan)
print(type(clan))
print(clan is None)`,
        tests: [
          { output: "None\n<class 'NoneType'>\nTrue" },
          { code: 'assert clan is None', label: 'Переменная clan равна None' },
        ],
      },
    ],
  },

  {
    id: 2,
    slug: 'operators',
    title: 'Операторы и выражения',
    subtitle: 'Арифметика, сравнения, логика and/or/not, приоритет и +=',
    code: '02',
    zone: 'Зона 02 · Вычислительное ядро',
    story: 'Переменные есть — пора заставить их работать! На этом рубеже ты освоишь все виды деления, степени, сравнения и булеву логику.',
    levels: [
      {
        id: 'c2_l1',
        title: 'Арифметические операторы: + - * / // % **',
        xp: 110,
        visual: {
          kind: 'types',
          caption: 'Три особых оператора Python, которые часто спрашивают',
          items: [
            { tag: '17 / 5', sample: '3.4', desc: 'Обычное деление (всегда float)' },
            { tag: '17 // 5', sample: '3', desc: 'Целая часть от деления' },
            { tag: '17 % 5', sample: '2', desc: 'Остаток от деления' },
            { tag: '2 ** 10', sample: '1024', desc: 'Возведение в степень' },
          ],
        },
        theory: [
          'Помимо привычных `+`, `-`, `*` и `/`, в Python есть три суперполезных оператора:',
          '• `//` — целочисленное деление (сколько целых раз помещается).\n• `%` — остаток от деления (например, сколько останется после деления).\n• `**` — возведение в степень (`2 ** 3` → `8`).',
        ],
        example: `apples = 17
box_size = 5
boxes = apples // box_size   # 3 полные коробки
left = apples % box_size     # 2 яблока останется
power = 3 ** 4               # 81
print(boxes, left, power)    # 3 2 81`,
        task: 'У игрока `coins = 137` монет. Зелье стоит `25` монет. Выведи на трёх строках: 1) сколько целых зелий можно купить (`//`), 2) сколько монет останется (`%`), 3) чему равно `2 ** 8`.',
        expectedDisplay: '5\n12\n256',
        starter: 'coins = 137\nprice = 25\n# Выведи целое число зелий, остаток монет и 2 в степени 8\n',
        hint: 'Используй целочисленное деление // для количества зелий, оператор остатка % для сдачи и ** для степени.',
        answer: `coins = 137
price = 25
print(coins // price)
print(coins % price)
print(2 ** 8)`,
        tests: [
          { output: '5\n12\n256' },
        ],
      },
      {
        id: 'c2_l2',
        title: 'Операторы сравнения: == != < > <= >=',
        xp: 110,
        visual: {
          kind: 'compare',
          caption: 'Любое сравнение возвращает bool: True или False',
          leftTitle: 'Присваивание (=)',
          leftItems: ['hp = 100  # кладёт 100 в hp'],
          rightTitle: 'Сравнение (== и !=)',
          rightItems: ['hp == 100  # → True (равно?)', 'hp != 0    # → True (не равно?)'],
        },
        theory: [
          'Одиночное `=` сохраняет значение, а двойное `==` проверяет равенство и возвращает `True` или `False`.',
          'В Python работают даже двойные неравенства, как в математике: `1 <= level <= 10`!',
        ],
        example: `x = 15
print(x == 10)        # False (15 не равно 10)
print(x != 10)        # True  (15 не равно 10)
print(1 <= x <= 20)   # True  (15 лежит между 1 и 20)`,
        task: 'Считай целое число `n = int(input())`. Выведи на трёх строках результаты проверок: 1) `n == 100`, 2) `n != 0`, 3) `10 <= n <= 50`.',
        expectedDisplay: 'False\nTrue\nTrue',
        defaultStdin: '25',
        starter: 'n = int(input())\n# Выведи три проверки на отдельных строках\n',
        hint: 'Передай каждое из трёх сравнений в отдельный print(). Для диапазона используй двойное неравенство.',
        answer: `n = int(input())
print(n == 100)
print(n != 0)
print(10 <= n <= 50)`,
        tests: [
          { input: '25', output: 'False\nTrue\nTrue' },
          { input: '100', output: 'True\nTrue\nFalse' },
          { input: '0', output: 'False\nFalse\nFalse' },
        ],
      },
      {
        id: 'c2_l3',
        title: 'Логические операторы: and, or, not',
        xp: 120,
        defaultStdin: '15\n1',
        visual: {
          kind: 'types',
          caption: 'Комбинируем несколько условий в одно решение',
          items: [
            { tag: 'A and B', sample: 'И', desc: 'True, только если ОБА условия True' },
            { tag: 'A or B', sample: 'ИЛИ', desc: 'True, если ХОТЯ БЫ ОДНО True' },
            { tag: 'not A', sample: 'НЕ', desc: 'Переворачивает True ↔ False' },
          ],
        },
        theory: [
          '`and` требует выполнения обоих условий сразу. `or` пропускает, если выполнено хотя бы одно. `not` инвертирует результат.',
        ],
        example: `age = 16
has_ticket = True
is_vip = False

# Пускаем если (возраст >= 18 и есть билет) или это VIP
allowed = (age >= 18 and has_ticket) or is_vip
print(allowed)  # False`,
        task: 'Вход в подземелье открыт, если `level >= 10` **И** есть ключ (`has_key == 1`), **ИЛИ** если уровень игрока `level >= 50`. Считай `level` и `has_key` (`0` или `1`) и выведи `True` или `False`.',
        expectedDisplay: 'True',
        starter: 'level = int(input())\nhas_key = int(input())\n\n# Выведи логическое выражение допуска\n',
        hint: 'Собери условие из двух частей: первую пару (level >= 10 and has_key == 1) соедини через or со второй проверкой level >= 50.',
        answer: `level = int(input())
has_key = int(input())
print((level >= 10 and has_key == 1) or level >= 50)`,
        tests: [
          { input: '15\n1', output: 'True' },
          { input: '15\n0', output: 'False' },
          { input: '55\n0', output: 'True' },
        ],
      },
      {
        id: 'c2_l4',
        title: 'Приоритет операторов',
        xp: 110,
        visual: {
          kind: 'pipeline',
          caption: 'От высшего приоритета к низшему (скобки всегда главнее всех!)',
          steps: ['1. ( ... )', '2. **', '3. * / // %', '4. + -', '5. == < >', '6. not → and → or'],
        },
        theory: [
          'Как и в школе, умножение и степень выполняются раньше сложения, а в логике порядок всегда такой: сначала `not`, затем `and`, в конце `or`.',
          'Когда сомневаешься или хочешь изменить порядок — ставь круглые скобки `(...)`.',
        ],
        example: `a = 5
b = 3
print(a + b * 2)     # 11 (сначала 3 * 2)
print((a + b) * 2)   # 16 (сначала скобки 5 + 3)`,
        task: 'В стартовом коде формула урона `base + bonus * crit` считает неправильно: нужно сначала сложить `base = 20` и `bonus = 10`, а уже сумму умножить на `crit = 3`. Исправь скобками и выведи результат.',
        expectedDisplay: '90',
        starter: 'base = 20\nbonus = 10\ncrit = 3\n\ndamage = base + bonus * crit\nprint(damage)\n',
        hint: 'Оберни сложение base + bonus в круглые скобки, чтобы оно выполнилось раньше умножения.',
        answer: `base = 20
bonus = 10
crit = 3

damage = (base + bonus) * crit
print(damage)`,
        tests: [
          { output: '90' },
        ],
      },
      {
        id: 'c2_l5',
        title: 'Составные операторы: +=, -=, *=, //=',
        xp: 110,
        visual: {
          kind: 'boxes',
          caption: 'Короткая запись обновления переменной на месте',
          items: [
            { name: 'score += 50', value: 'то же, что score = score + 50', type: 'op' },
            { name: 'score *= 2', value: 'то же, что score = score * 2', type: 'op' },
          ],
        },
        theory: [
          'В играх и алгоритмах переменные постоянно меняются: очки растут, здоровье тратится.',
          'Вместо `score = score + 10` пишут коротко: `score += 10`. Аналогично работают `-=`, `*=`, `//=` и `%=`.',
        ],
        example: `hp = 50
hp += 20    # стало 70
hp *= 2     # стало 140
hp -= 40    # стало 100
print(hp)   # 100`,
        task: 'Начни с `xp = 100`. Последовательно с помощью составных операторов: прибавь `50` (`+=`), умножь результат на `2` (`*=`) и вычти `30` (`-=`). Выведи итоговый `xp`.',
        expectedDisplay: '270',
        starter: 'xp = 100\n# Примени += 50, *= 2 и -= 30, затем выведи xp\n',
        hint: 'Каждое изменение переменной запиши на новой строке через составной оператор, а в конце выведи итог.',
        answer: `xp = 100
xp += 50
xp *= 2
xp -= 30
print(xp)`,
        tests: [
          { output: '270' },
          { code: 'assert xp == 270', label: 'Переменная xp равна 270' },
        ],
      },
    ],
  },

  {
    id: 3,
    slug: 'conditions',
    title: 'Условные конструкции',
    subtitle: 'Ветвления if / elif / else, вложенные условия и тернарный оператор',
    code: '03',
    zone: 'Зона 03 · Развилки логики',
    story: 'До сих пор код шёл строго сверху вниз. Теперь программа научится принимать решения и выбирать путь в зависимости от ситуации!',
    levels: [
      {
        id: 'c3_l1',
        title: 'Конструкция if, elif, else',
        xp: 120,
        defaultStdin: '85',
        visual: {
          kind: 'flow',
          caption: 'Python проверяет ветки сверху вниз и выполняет ПЕРВУЮ подходящую',
          branches: [
            { cond: 'if score >= 90:', res: '"Золото"' },
            { cond: 'elif score >= 60:', res: '"Серебро"' },
            { cond: 'else:', res: '"Бронза"' },
          ],
        },
        theory: [
          'После условия в `if`, `elif` («иначе если») и `else` ставится двоеточие `:`, а блок кода внутри сдвигается на **4 пробела**.',
          'Как только одна ветка сработала, остальные `elif`/`else` пропускаются.',
        ],
        example: `temp = 18
if temp >= 25:
    print("Жарко")
elif temp >= 10:
    print("Тепло")     # сработает эта ветка
else:
    print("Холодно")`,
        task: 'Считай `score = int(input())`. Выведи `"Золото"`, если `score >= 90`; `"Серебро"`, если `score >= 60`; иначе выведи `"Бронза"`.',
        expectedDisplay: 'Серебро',
        starter: 'score = int(input())\n\nif score >= 90:\n    print("Золото")\n# Допиши elif и else\n',
        hint: 'После первой ветки if добавь elif для порога 60 и else для всех остальных значений. Не забудь отступ 4 пробела перед print().',
        answer: `score = int(input())

if score >= 90:
    print("Золото")
elif score >= 60:
    print("Серебро")
else:
    print("Бронза")`,
        tests: [
          { input: '95', output: 'Золото' },
          { input: '85', output: 'Серебро' },
          { input: '40', output: 'Бронза' },
        ],
      },
      {
        id: 'c3_l2',
        title: 'Вложенные условия',
        xp: 130,
        defaultStdin: '1\n1234',
        visual: {
          kind: 'flow',
          caption: 'Условие внутри условия: второй рубеж проверяется только после первого',
          branches: [
            { cond: 'has_card == 1 → pin == 1234', res: '"Доступ открыт"' },
            { cond: 'has_card == 1 → иначе', res: '"Неверный ПИН"' },
            { cond: 'has_card != 1', res: '"Нет карты"' },
          ],
        },
        theory: [
          'Внутри блока `if` можно написать ещё один `if` (с отступом уже в 8 пробелов для его тела). Это удобно, когда вторая проверка имеет смысл только при успехе первой.',
        ],
        example: `is_logged = True
role = "admin"

if is_logged:
    if role == "admin":
        print("Панель управления")
    else:
        print("Обычный профиль")
else:
    print("Сначала войдите")`,
        task: 'Считай `has_card = int(input())` и `pin = int(input())`. Если `has_card == 1`, проверь внутри: при `pin == 1234` выведи `"Доступ открыт"`, иначе `"Неверный ПИН"`. Если же `has_card != 1`, выведи `"Нет карты"`.',
        expectedDisplay: 'Доступ открыт',
        starter: 'has_card = int(input())\npin = int(input())\n\n# Реализуй вложенную проверку\n',
        hint: 'Сначала проверь has_card == 1 во внешнем if. Внутри него размести внутренний if/else для проверки pin, а на внешнем else выведи "Нет карты".',
        answer: `has_card = int(input())
pin = int(input())

if has_card == 1:
    if pin == 1234:
        print("Доступ открыт")
    else:
        print("Неверный ПИН")
else:
    print("Нет карты")`,
        tests: [
          { input: '1\n1234', output: 'Доступ открыт' },
          { input: '1\n9999', output: 'Неверный ПИН' },
          { input: '0\n1234', output: 'Нет карты' },
        ],
      },
      {
        id: 'c3_l3',
        title: 'Тернарный условный оператор',
        xp: 130,
        defaultStdin: '18',
        visual: {
          kind: 'machine',
          caption: 'Однострочный выбор значения: X if условие else Y',
          input: 'hp = 0',
          fn: '"Жив" if hp > 0 else "Пал"',
          output: '"Пал"',
        },
        theory: [
          'Когда нужно просто выбрать одно из двух значений для переменной, вместо 4 строк `if/else` пишут одну:',
          '`значение = вариант_если_да if условие else вариант_если_нет`',
        ],
        example: `speed = 110
status = "Превышение" if speed > 90 else "Норма"
print(status)  # Превышение`,
        task: 'Считай число `n = int(input())`. В одну строку через тернарный оператор запиши в переменную `parity` строку `"Чётное"`, если `n % 2 == 0`, иначе `"Нечётное"`, и выведи `parity`.',
        expectedDisplay: 'Чётное',
        starter: 'n = int(input())\nparity = \nprint(parity)\n',
        hint: 'Сначала напиши значение для True ("Чётное"), затем if с проверкой остатка от деления на 2, затем else и второй вариант.',
        answer: `n = int(input())
parity = "Чётное" if n % 2 == 0 else "Нечётное"
print(parity)`,
        tests: [
          { input: '18', output: 'Чётное' },
          { input: '7', output: 'Нечётное' },
        ],
      },
    ],
  },

  {
    id: 4,
    slug: 'strings',
    title: 'Строки',
    subtitle: 'Кавычки, срезы [start:stop:step], методы строк, len/in и форматирование',
    code: '04',
    zone: 'Зона 04 · Лаборатория текста',
    story: 'Текст повсюду: логи, команды, сообщения, JSON. В Python строки невероятно мощные — разберём их по символам!',
    levels: [
      {
        id: 'c4_l1',
        title: 'Создание строк и кавычки',
        xp: 110,
        visual: {
          kind: 'boxes',
          caption: 'Одинарные и двойные кавычки равноправны — выбирай удобные',
          items: [
            { name: 's1', value: '\'Курс "KIRO"\'', type: 'str' },
            { name: 's2', value: '"It\'s Python"', type: 'str' },
          ],
        },
        theory: [
          'Строку можно задать в одинарных `\'...\'` или двойных `"..."` кавычках. Если внутри текста нужны двойные кавычки — оберни строку в одинарные (или экранируй слэшем `\\"`).',
        ],
        example: `phrase = 'Фильм "Матрица" вышел в 1999'
print(phrase)  # Фильм "Матрица" вышел в 1999`,
        task: 'Выведи ровно такую строку (вместе с двойными кавычками внутри): `Добро пожаловать в "Python Arena"!`',
        expectedDisplay: 'Добро пожаловать в "Python Arena"!',
        starter: '# Используй одинарные кавычки снаружи или экранирование\n',
        hint: 'Оберни всю фразу снаружи в одинарные кавычки, тогда двойные кавычки внутри останутся частью текста.',
        answer: `print('Добро пожаловать в "Python Arena"!')`,
        tests: [
          { output: 'Добро пожаловать в "Python Arena"!' },
        ],
      },
      {
        id: 'c4_l2',
        title: 'Индексация и срезы [start:stop:step]',
        xp: 130,
        visual: {
          kind: 'tape',
          caption: 'Индексы начинаются с 0 слева и с -1 справа',
          cells: ['P', 'Y', 'T', 'H', 'O', 'N'],
          indices: ['0', '1', '2', '3', '4', '5'],
          negIndices: ['-6', '-5', '-4', '-3', '-2', '-1'],
        },
        theory: [
          'Каждый символ строки имеет номер — **индекс** (начиная с `0`). Отрицательный индекс `-1` берёт последний символ.',
          'Срез `s[start:stop:step]` вырезает подстроку от `start` до `stop` (не включая `stop`) с шагом `step`. А трюк `s[::-1]` разворачивает строку задом наперёд!',
        ],
        example: `word = "HELLO_WORLD"
print(word[:5])     # HELLO (первые 5 символов: индексы 0..4)
print(word[6:])     # WORLD (с 6-го индекса до конца)
print(word[-1])     # D     (последний символ)
print(word[::-1])   # DLROW_OLLEH (разворот с шагом -1)`,
        task: 'Дана строка `code = "PYTHON_ARENA"`. Выведи на трёх строках: 1) первые 6 символов (`code[:6]`), 2) последний символ (`code[-1]`), 3) всю строку задом наперёд (`code[::-1]`).',
        expectedDisplay: 'PYTHON\nA\nANERA_NOHTYP',
        starter: 'code = "PYTHON_ARENA"\n# Выведи три среза/индекса\n',
        hint: 'Вызови print() три раза: сначала срез от начала до 6, затем обращение по индексу -1 и срез с шагом -1.',
        answer: `code = "PYTHON_ARENA"
print(code[:6])
print(code[-1])
print(code[::-1])`,
        tests: [
          { output: 'PYTHON\nA\nANERA_NOHTYP' },
        ],
      },
      {
        id: 'c4_l3',
        title: 'Методы: .strip(), .lower(), .upper(), .replace()',
        xp: 120,
        visual: {
          kind: 'pipeline',
          caption: 'Строки неизменяемы — каждый метод возвращает НОВУЮ очищенную строку',
          steps: ['"  Py-Bot  "', '.strip()', '.upper()', '.replace("-", "_")', '"PY_BOT"'],
        },
        theory: [
          'Методы строк **не меняют** исходную строку на месте, а возвращают новую — поэтому результат сохраняют в переменную или вызывают цепочкой:',
          '• `.strip()` — убирает пробелы по краям\n• `.lower()` / `.upper()` — переводит в нижний / верхний регистр\n• `.replace(old, new)` — заменяет все вхождения подстроки',
        ],
        example: `stroka = "    hello    "
stroka = stroka.strip()       # убрали пробелы по краям -> "hello"
print(stroka)                 # hello

msg = "  old_tag  "
res = msg.strip().replace("old", "new").upper()
print(res)                    # NEW_TAG`,
        task: 'Дана «грязная» строка `raw = "   hello, bad world!   "`. Убери пробелы по краям, замени `"bad"` на `"python"` и переведи всё в верхний регистр. Выведи результат.',
        expectedDisplay: 'HELLO, PYTHON WORLD!',
        starter: 'raw = "   hello, bad world!   "\n# Очисти, замени слово и сделай ВЕРХНИЙ регистр\n',
        hint: 'Примени к raw по цепочке три метода: сначала очистку краёв .strip(), затем замену .replace(), и в конце .upper(). Результат сохрани в переменную и выведи.',
        answer: `raw = "   hello, bad world!   "
clean = raw.strip().replace("bad", "python").upper()
print(clean)`,
        tests: [
          { output: 'HELLO, PYTHON WORLD!' },
        ],
      },
      {
        id: 'c4_l4',
        title: 'Разбиение и сборка: .split() и .join()',
        xp: 130,
        visual: {
          kind: 'pipeline',
          caption: 'split превращает строку в список слов, join склеивает список обратно',
          steps: ['"one two three"', '.split()', '["one", "two", "three"]', '" -> ".join(...)', '"one -> two -> three"'],
        },
        theory: [
          '`text.split()` режет строку по пробелам (или по указанному разделителю) в список слов.',
          '`sep.join(words)` берёт список строк и склеивает их через разделитель `sep`.',
        ],
        example: `text = "red green blue"
parts = text.split()          # ["red", "green", "blue"]
joined = "_".join(parts)      # "red_green_blue"
print(joined)                 # red_green_blue`,
        task: 'Считай строку слов через пробел (`input()`), разбей её на слова через `.split()` и склей обратно через дефис `"-"`. Выведи результат.',
        expectedDisplay: 'python-is-super-fast',
        defaultStdin: 'python is super fast',
        starter: 'line = input()\n# Разбей на слова и соедини через "-"\n',
        hint: 'Сначала получи список слов вызовом .split() у строки line, а затем передай этот список в "-".join(...).',
        answer: `line = input()
words = line.split()
print("-".join(words))`,
        tests: [
          { input: 'python is super fast', output: 'python-is-super-fast' },
          { input: 'a b c', output: 'a-b-c' },
        ],
      },
      {
        id: 'c4_l5',
        title: 'Длина строки len() и оператор in',
        xp: 110,
        defaultStdin: 'secret_admin_key',
        visual: {
          kind: 'boxes',
          caption: 'len() считает символы, а оператор in ищет подстроку внутри строки',
          items: [
            { name: 'len("KIRO")', value: '4', type: 'int' },
            { name: '"admin" in text', value: 'True', type: 'bool' },
          ],
        },
        theory: [
          '`len(s)` возвращает количество символов в строке (включая пробелы).',
          'Выражение `sub in s` возвращает `True`, если подстрока `sub` встречается внутри `s`.',
        ],
        example: `code = "user_vip_01"
print(len(code))          # 11
print("vip" in code)      # True
print("mod" in code)      # False`,
        task: 'Считай строку `token = input()`. На первой строке выведи её длину (`len`), на второй — содержит ли она подстроку `"admin"` (`in`).',
        expectedDisplay: '16\nTrue',
        starter: 'token = input()\n# Выведи длину token и наличие "admin" в нём\n',
        hint: 'Первым print() выведи результат len(), вторым — логическую проверку через оператор in.',
        answer: `token = input()
print(len(token))
print("admin" in token)`,
        tests: [
          { input: 'secret_admin_key', output: '16\nTrue' },
          { input: 'guest_123', output: '9\nFalse' },
        ],
      },
      {
        id: 'c4_l6',
        title: 'Форматирование (.format, %, f) и многострочные строки',
        xp: 130,
        visual: {
          kind: 'types',
          caption: 'Три поколения форматирования и тройные кавычки """..."""',
          items: [
            { tag: 'f"{x:.2f}"', sample: 'f-string', desc: 'Современный стандарт (округление до 2 знаков)' },
            { tag: '"{}".format(x)', sample: '.format()', desc: 'Метод шаблонов' },
            { tag: '"%s" % x', sample: '%-формат', desc: 'Старый C-стиль (встречается в логах)' },
            { tag: '"""..."""', sample: 'Multiline', desc: 'Многострочный текст с переносами' },
          ],
        },
        theory: [
          'В чужом коде ты встретишь все три способа форматирования: `f"..."`, `"Привет, {}".format(name)` и `"Привет, %s" % name`.',
          'Спецификатор `:.2f` внутри f-строки оставляет ровно 2 знака после запятой, а тройные кавычки `"""..."""` хранят текст с переносами строк.',
        ],
        example: `price = 19.987
print(f"Цена: {price:.2f}")   # Цена: 19.99

note = """Строка А
Строка Б"""
print(note)`,
        task: 'Дано число `pi = 3.14159`. На первой строке выведи его с 2 знаками после точки через f-строку (`f"PI={pi:.2f}"`). А затем выведи двухстрочный баннер через `"""..."""` со строками `LINE 1` и `LINE 2`.',
        expectedDisplay: 'PI=3.14\nLINE 1\nLINE 2',
        starter: 'pi = 3.14159\n\n# 1) Выведи f"PI={pi:.2f}"\n# 2) Создай многострочный banner через """...""" и выведи его\n',
        hint: 'Многострочная переменная banner уже создана в стартовом коде — осталось вывести её через print().',
        answer: `pi = 3.14159
print(f"PI={pi:.2f}")

banner = """LINE 1
LINE 2"""
print(banner)`,
        tests: [
          { output: 'PI=3.14\nLINE 1\nLINE 2' },
        ],
      },
    ],
  },

  {
    id: 5,
    slug: 'collections',
    title: 'Списки, кортежи, множества, словари',
    subtitle: 'list, tuple, set, dict, вложенные структуры и comprehensions',
    code: '05',
    zone: 'Зона 05 · Хранилище структур',
    story: 'Одной переменной мало, когда в игре сотни предметов и игроков. Освой четыре главные коллекции Python и научись собирать их в одну строку!',
    levels: [
      {
        id: 'c5_l1',
        title: 'Списки: создание, индексация и срезы',
        xp: 120,
        visual: {
          kind: 'tape',
          caption: 'Список (list) — упорядоченный изменяемый ряд элементов в [квадратных скобках]',
          cells: ['"меч"', '"щит"', '"зелье"', '"лук"'],
          indices: ['0', '1', '2', '3'],
          negIndices: ['-4', '-3', '-2', '-1'],
        },
        theory: [
          'Список `items = ["меч", "щит", "зелье", "лук"]` хранит элементы по порядку. Как и у строк, работают индексы `items[0]`, `items[-1]` и срезы `items[1:3]`.',
          'В отличие от строк, элементы списка **можно менять по индексу**: `items[0] = "посох"`.',
        ],
        example: `colors = ["red", "green", "blue", "yellow"]
colors[0] = "black"       # заменили первый элемент
print(colors[0])          # black
print(colors[-2:])        # ['blue', 'yellow'] (два последних)`,
        task: 'Дан список `bag = ["меч", "щит", "зелье", "лук"]`. Замени первый элемент (`bag[0]`) на `"посох"`, затем выведи первый элемент на первой строке и срез из последних двух элементов (`bag[-2:]`) на второй.',
        expectedDisplay: "посох\n['зелье', 'лук']",
        starter: 'bag = ["меч", "щит", "зелье", "лук"]\n# Замени bag[0] и выведи bag[0] и bag[-2:]\n',
        hint: 'Присвой новое значение элементу с индексом 0, а затем в двух print() выведи bag[0] и срез от -2 до конца.',
        answer: `bag = ["меч", "щит", "зелье", "лук"]
bag[0] = "посох"
print(bag[0])
print(bag[-2:])`,
        tests: [
          { output: "посох\n['зелье', 'лук']" },
        ],
      },
      {
        id: 'c5_l2',
        title: 'Методы списков: append, extend, insert, remove, pop, sort',
        xp: 140,
        visual: {
          kind: 'types',
          caption: 'Главные операции со списком (меняют список на месте!)',
          items: [
            { tag: '.append(x)', sample: '+ в конец', desc: 'Добавляет один элемент в конец' },
            { tag: '.extend([...])', sample: '+ пачка', desc: 'Добавляет все элементы другого списка' },
            { tag: '.insert(i, x)', sample: 'вставка', desc: 'Вставляет x на позицию i' },
            { tag: '.pop() / .sort()', sample: 'удалить / сорт', desc: 'Удаляет по индексу / сортирует по возрастанию' },
          ],
        },
        theory: [
          'В отличие от строк, методы списка **изменяют сам список на месте** (присваивать обратно `nums = nums.sort()` НЕ нужно, иначе получишь `None`!):',
          '• `.append(x)` — один элемент в хвост\n• `.extend([a, b])` — досыпать элементы из списка\n• `.insert(0, x)` — вставить по индексу\n• `.remove(x)` — удалить по значению, `.pop()` — забрать последний\n• `.sort()` — отсортировать по возрастанию',
        ],
        example: `arr = [5, 2]
arr.append(9)          # [5, 2, 9]
arr.extend([1, 4])     # [5, 2, 9, 1, 4]
arr.remove(5)          # [2, 9, 1, 4]
arr.sort()             # [1, 2, 4, 9]
print(arr)             # [1, 2, 4, 9]`,
        task: 'Дан список `nums = [30, 10]`. Добавь в конец `20` (`.append`), досыпь `[50, 40]` (`.extend`), удали `30` (`.remove`), отсортируй по возрастанию (`.sort`) и выведи список.',
        expectedDisplay: '[10, 20, 40, 50]',
        starter: 'nums = [30, 10]\n# Выполни append, extend, remove, sort и выведи nums\n',
        hint: 'Вызывай методы у nums по одному на каждой новой строке без присваивания результата, а в конце напечатай nums.',
        answer: `nums = [30, 10]
nums.append(20)
nums.extend([50, 40])
nums.remove(30)
nums.sort()
print(nums)`,
        tests: [
          { output: '[10, 20, 40, 50]' },
        ],
      },
      {
        id: 'c5_l3',
        title: 'Кортежи (tuple) и их отличие от списков',
        xp: 120,
        visual: {
          kind: 'compare',
          caption: 'Кортеж — неизменяемый список. Защищён от случайной перезаписи!',
          leftTitle: 'Список [list] — изменяемый',
          leftItems: ['pos = [10, 20]', 'pos[0] = 99  # можно'],
          rightTitle: 'Кортеж (tuple) — неизменяемый',
          rightItems: ['point = (10, 20)', 'x, y = point  # удобная распаковка!'],
        },
        theory: [
          'Кортеж записывается в круглых скобках: `coords = (10, 25)`. Его нельзя изменить после создания (`coords[0] = 5` вызовет ошибку).',
          'Зато кортежи занимают меньше памяти, могут быть ключами словаря и легко распаковываются: `x, y = coords`.',
        ],
        example: `size = (1920, 1080)
w, h = size
print(type(size))        # <class 'tuple'>
print(f"{w}x{h}")        # 1920x1080`,
        task: 'Создай кортеж `spawn = (120, 340)`. Распакуй его в переменные `x, y = spawn` и выведи на первой строке `type(spawn)`, а на второй — f-строку `f"X={x}, Y={y}"`.',
        expectedDisplay: "<class 'tuple'>\nX=120, Y=340",
        starter: 'spawn = (120, 340)\n# Распакуй в x, y и выведи тип и координаты\n',
        hint: 'Распакуй кортеж одной строкой x, y = spawn, затем в двух print() выведи type(spawn) и отформатированную f-строку.',
        answer: `spawn = (120, 340)
x, y = spawn
print(type(spawn))
print(f"X={x}, Y={y}")`,
        tests: [
          { output: "<class 'tuple'>\nX=120, Y=340" },
          { code: 'assert isinstance(spawn, tuple)', label: 'spawn должен быть кортежем' },
        ],
      },
      {
        id: 'c5_l4',
        title: 'Множества (set): уникальность и операции',
        xp: 130,
        visual: {
          kind: 'types',
          caption: 'Множество автоматически удаляет дубликаты и умеет находить пересечения',
          items: [
            { tag: 'set([1, 1, 2])', sample: '{1, 2}', desc: 'Оставляет только уникальные' },
            { tag: 'A & B', sample: 'Пересечение', desc: 'Элементы, которые есть и в A, и в B' },
            { tag: 'A | B', sample: 'Объединение', desc: 'Все уникальные из обоих множеств' },
            { tag: 'A - B', sample: 'Разность', desc: 'Есть в A, но нет в B' },
          ],
        },
        theory: [
          'Множество `set` хранит **только уникальные элементы** без дублей.',
          'Над двумя множествами работают быстрые операции: `&` (общие элементы), `|` (все вместе), `-` (разность). Чтобы вывести элементы в предсказуемом порядке, множество оборачивают в `sorted(...)`.',
        ],
        example: `s1 = {"js", "html", "css"}
s2 = {"css", "react", "js"}
common = sorted(s1 & s2)      # ['css', 'js']
total_count = len(s1 | s2)    # 4 (уникальных всего)
print(common)
print(total_count)`,
        task: 'Даны навыки двух игроков: `a = {"python", "sql", "git"}` и `b = {"sql", "docker", "python"}`. Выведи отсортированный список (`sorted(...)`) их **общих** навыков (`&`), а на второй строке — количество всех уникальных навыков обоих (`len(a | b)`).',
        expectedDisplay: "['python', 'sql']\n4",
        starter: 'a = {"python", "sql", "git"}\nb = {"sql", "docker", "python"}\n\n# 1) print(sorted(a & b))\n# 2) выведи количество элементов в объединении a | b\n',
        hint: 'Для пересечения используй оператор &, для объединения — |. Не забудь обернуть пересечение в sorted(), а объединение в len().',
        answer: `a = {"python", "sql", "git"}
b = {"sql", "docker", "python"}

print(sorted(a & b))
print(len(a | b))`,
        tests: [
          { output: "['python', 'sql']\n4" },
        ],
      },
      {
        id: 'c5_l5',
        title: 'Словари (dict): ключи, .get(), .keys(), .values(), .items()',
        xp: 140,
        visual: {
          kind: 'boxes',
          caption: 'Словарь хранит пары ключ → значение и ищет по ключу мгновенно',
          items: [
            { name: '"hp" → 100', value: 'hero["hp"]', type: 'pair' },
            { name: '.get("mana", 0)', value: '0 (без ошибки KeyError!)', type: 'safe' },
          ],
        },
        theory: [
          'Словарь: `hero = {"name": "Kiro", "hp": 100}`. Добавить или обновить ключ можно так: `hero["level"] = 2`.',
          '• `hero.get("mana", 0)` безопасно вернёт `0`, если ключа `"mana"` нет.\n• `.keys()` — все ключи, `.values()` — все значения, `.items()` — пары `(ключ, значение)`.',
        ],
        example: `bag = {"apples": 3, "pears": 2}
bag["oranges"] = 5              # добавили новый ключ
print(bag.get("bananas", 0))    # 0 (ключа нет, вернулось 0)
print(sum(bag.values()))        # 10 (3 + 2 + 5)`,
        task: 'Дан словарь `stats = {"hp": 120, "attack": 45}`. Добавь в него ключ `"defense"` со значением `30`. Выведи на первой строке `stats.get("mana", 0)`, а на второй — сумму всех значений словаря `sum(stats.values())`.',
        expectedDisplay: '0\n195',
        starter: 'stats = {"hp": 120, "attack": 45}\n# Добавь "defense": 30 и выведи get("mana", 0) и сумму значений\n',
        hint: 'Сначала запиши в словарь новый ключ через квадратные скобки, затем вызови .get() и sum(stats.values()) в отдельных print().',
        answer: `stats = {"hp": 120, "attack": 45}
stats["defense"] = 30
print(stats.get("mana", 0))
print(sum(stats.values()))`,
        tests: [
          { output: '0\n195' },
          { code: 'assert stats.get("defense") == 30', label: 'Ключ defense равен 30' },
        ],
      },
      {
        id: 'c5_l6',
        title: 'Вложенные структуры данных',
        xp: 130,
        visual: {
          kind: 'boxes',
          caption: 'Список словарей — главный формат JSON-ответов любого API',
          items: [
            { name: 'party[0]["name"]', value: '"Aria"', type: 'str' },
            { name: 'party[1]["skills"][0]', value: '"fire"', type: 'str' },
          ],
        },
        theory: [
          'Словари можно класть внутрь списков, а списки — внутрь словарей. Обращение идёт цепочкой скобок слева направо: сначала индекс в списке, затем ключ в словаре.',
        ],
        example: `users = [
    {"login": "ana", "tags": ["pro", "vip"]},
    {"login": "bob", "tags": ["new", "free"]},
]
print(users[0]["login"])      # ana
print(users[0]["tags"][1])    # vip`,
        task: 'Дана команда `party` (список словарей). Выведи имя второго героя (`party[1]["name"]`) и его второй навык (`party[1]["skills"][1]`) через пробел.',
        expectedDisplay: 'Max shield',
        starter: 'party = [\n    {"name": "Aria", "skills": ["heal", "light"]},\n    {"name": "Max", "skills": ["sword", "shield"]},\n]\n\n# Выведи имя второго героя и его второй навык\n',
        hint: 'Помни, что индексация начинается с 0: второй элемент списка имеет индекс 1. Передай оба обращения в print() через запятую.',
        answer: `party = [
    {"name": "Aria", "skills": ["heal", "light"]},
    {"name": "Max", "skills": ["sword", "shield"]},
]

print(party[1]["name"], party[1]["skills"][1])`,
        tests: [
          { output: 'Max shield' },
        ],
      },
      {
        id: 'c5_l7',
        title: 'Comprehensions: генераторы списков, словарей и множеств',
        xp: 150,
        visual: {
          kind: 'machine',
          caption: 'List / Dict Comprehension собирает новую коллекцию одной выразительной строкой',
          input: '[1, 2, 3, 4]',
          fn: '[x * x for x in nums if x % 2 == 0]',
          output: '[4, 16]',
        },
        theory: [
          'Генератор списка (list comprehension) собирает новый список по правилу: `[выражение for элемент in коллекция if условие]`.',
          'Точно так же в фигурных скобках создаются словари `{ключ: значение for ...}` и множества `{x for ...}`!',
        ],
        example: `data = [10, 15, 20, 25]
doubled = [x * 2 for x in data if x >= 20]   # [40, 50]
table = {x: x + 1 for x in data if x < 20}   # {10: 11, 15: 16}
print(doubled)
print(table)`,
        task: 'Дан список `nums = [1, 2, 3, 4, 5, 6]`. Создай: 1) список `squares` квадратов только чётных чисел из `nums`, 2) словарь `mapping` вида `{число: число * 10}` для чисел больше `4`. Выведи `squares` и `mapping` на отдельных строках.',
        expectedDisplay: '[4, 16, 36]\n{5: 50, 6: 60}',
        starter: 'nums = [1, 2, 3, 4, 5, 6]\n\n# Создай squares (list comprehension) и mapping (dict comprehension)\n\nprint(squares)\nprint(mapping)\n',
        hint: 'Для словаря используй фигурные скобки { ... } с двоеточием между ключом x и значением x * 10, а в конце добавь условие if x > 4.',
        answer: `nums = [1, 2, 3, 4, 5, 6]

squares = [x * x for x in nums if x % 2 == 0]
mapping = {x: x * 10 for x in nums if x > 4}

print(squares)
print(mapping)`,
        tests: [
          { output: '[4, 16, 36]\n{5: 50, 6: 60}' },
        ],
      },
    ],
  },
]
