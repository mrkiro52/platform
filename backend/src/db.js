const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')
const bcrypt = require('bcryptjs')

const DATA_DIR = path.join(__dirname, '..', 'data')
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })

const db = new Database(path.join(DATA_DIR, 'kiro.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// ── Schema ──────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nickname        TEXT NOT NULL,
    name            TEXT NOT NULL,
    email           TEXT UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    track           TEXT DEFAULT 'Frontend',
    plan            TEXT DEFAULT 'С ментором',
    tariff          INTEGER DEFAULT 49900,
    points          INTEGER DEFAULT 0,
    streak          INTEGER DEFAULT 0,
    completed_tasks INTEGER DEFAULT 0,
    current_week    INTEGER DEFAULT 1,
    role            TEXT DEFAULT 'user',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS schedule (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    day_num       INTEGER NOT NULL,
    date_label    TEXT NOT NULL,
    type          TEXT NOT NULL DEFAULT 'lecture',
    title         TEXT NOT NULL,
    theory        TEXT DEFAULT '[]',
    tasks         TEXT DEFAULT '[]',
    hw            TEXT DEFAULT '',
    month         TEXT DEFAULT 'june',
    meeting_link  TEXT DEFAULT '',
    meeting_time  TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS library_days (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    day_number  INTEGER NOT NULL,
    date_label  TEXT DEFAULT '',
    title       TEXT NOT NULL,
    month       TEXT DEFAULT 'june',
    week_name   TEXT DEFAULT '',
    status      TEXT DEFAULT 'locked'
  );

  CREATE TABLE IF NOT EXISTS library_materials (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    day_id        INTEGER NOT NULL,
    material_type TEXT DEFAULT 'link',
    title         TEXT NOT NULL,
    meta          TEXT DEFAULT '',
    url           TEXT DEFAULT '#',
    FOREIGN KEY (day_id) REFERENCES library_days(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    description TEXT DEFAULT '',
    week        INTEGER DEFAULT 1,
    difficulty  TEXT DEFAULT 'medium',
    deadline    TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS user_tasks (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    task_id INTEGER NOT NULL,
    status  TEXT DEFAULT 'locked',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    UNIQUE(user_id, task_id)
  );

  CREATE TABLE IF NOT EXISTS announcements (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    title        TEXT NOT NULL,
    text         TEXT NOT NULL,
    icon         TEXT DEFAULT '📢',
    published_at TEXT DEFAULT (date('now'))
  );

  CREATE TABLE IF NOT EXISTS news (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    title        TEXT NOT NULL,
    text         TEXT NOT NULL,
    published_at TEXT DEFAULT (date('now'))
  );

  CREATE TABLE IF NOT EXISTS useful_links (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    description TEXT DEFAULT '',
    url         TEXT NOT NULL,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`)

// ── Seed (runs once when DB is empty) ───────────────────────────────────────
function seed() {
  const alreadySeeded = db.prepare('SELECT COUNT(*) as c FROM schedule').get().c > 0
  if (alreadySeeded) return

  // Schedule — June program
  const insEvent = db.prepare(`
    INSERT INTO schedule (day_num, date_label, type, title, theory, tasks, hw, month, meeting_link, meeting_time)
    VALUES (@num, @date, @type, @title, @theory, @tasks, @hw, @month, @meeting_link, @meeting_time)
  `)
  const j = (a) => JSON.stringify(a)
  const events = [
    { num:1,  date:'пн, 1 июня',   type:'intro',   title:'Вводное занятие: старт лагеря',                               month:'june', theory:j(['Знакомство с форматом: как устроены занятия, созвоны и ДЗ','Обзор платформы: где находить материалы, задания и расписание','Инструменты для старта: установка редактора кода и необходимого ПО','Рекомендации по учёбе, работе с ментором и одногруппниками','Знакомство участников: первый круговой созвон']), tasks:j(['Установить редактор кода и инструменты по инструкции на платформе','Написать программу "Hello, World!" и запустить в терминале']), hw:'Установить все инструменты и написать в чат: "Готов(а) к старту!" — это твой первый ДЗ.' },
    { num:2,  date:'вт, 2 июня',   type:'lecture', title:'Основы программирования: переменные, типы, условия',           month:'june', theory:j(['Что такое программа: инструкции, данные, порядок выполнения','Переменные и типы данных: числа, строки, булевы значения, пустое значение','Арифметические, логические операторы и операторы сравнения','Условные операторы: if / elif / else — синтаксис и примеры','Ввод и вывод данных: как программа общается с пользователем']), tasks:j(['Написать калькулятор с 4 операциями (+, −, ×, ÷)','Задача: "Угадай число" — пользователь вводит, программа сравнивает']), hw:'3 задачи на условия из Codeforces уровня A. Ссылки на платформе.' },
    { num:3,  date:'ср, 3 июня',   type:'lecture', title:'Основы программирования: циклы, функции, коллекции',           month:'june', theory:j(['Циклы: повторение по счётчику и по условию — когда что','Прерывание и продолжение цикла','Функции: объявление, параметры, возвращаемое значение, область видимости','Работа с коллекциями: массивы/списки — добавление, удаление, срезы','Принципы читаемого кода: именование, отступы, минимум комментариев']), tasks:j(['FizzBuzz — классика программирования','Функция для проверки является ли число простым','Написать таблицу умножения через вложенные циклы']), hw:'Функция подсчёта суммы всех чётных чисел в массиве. Написать 2 варианта: через цикл и через встроенные инструменты языка.' },
    { num:4,  date:'чт, 4 июня',   type:'lecture', title:'Алгоритмическое мышление и Big O',                              month:'june', theory:j(['Что такое алгоритм: чёткость, конечность, результат','Нотация Big O: O(1), O(n), O(n²), O(log n), O(n log n)','Как анализировать время и память алгоритма','Примеры: линейный vs бинарный поиск, пузырьковая vs быстрая сортировка','Зачем это знать: каждое техническое собеседование спрашивает Big O']), tasks:j(['Определить сложность 5 данных алгоритмов','Написать два решения одной задачи с разной сложностью — сравнить']), hw:'Задача: найти пару элементов с заданной суммой — два решения разной сложности.' },
    { num:5,  date:'пт, 5 июня',   type:'lecture', title:'Дискретная математика: логика и множества',                    month:'june', theory:j(['Булева алгебра: AND, OR, NOT, XOR, импликация, эквивалентность','Таблицы истинности: как строить и читать','Теория множеств: объединение, пересечение, разность, подмножество','Применение в программировании: битовые операции, фильтрация данных, индексы']), tasks:j(['Построить таблицу истинности для формулы с 3 переменными','Single Number (LeetCode #136) — через XOR']), hw:'Number of 1 Bits (LeetCode #191) и Power of Two (LeetCode #231) — через битовые операции.' },
    { num:6,  date:'сб, 6 июня',   type:'lecture', title:'Дискретная математика: графы и алгоритмы',                     month:'june', theory:j(['Граф: вершины, рёбра, типы (орграф, взвешенный, цикличный)','Представление: матрица смежности, список смежности — плюсы и минусы','BFS (поиск в ширину): алгоритм на очереди, применение','DFS (поиск в глубину): рекурсия и стек, применение','Алгоритмы на графах, создание и обзор графа через код']), tasks:j(['Реализовать BFS и DFS','Number of Islands (LeetCode #200)']), hw:'Clone Graph (LeetCode #133).' },
    { num:7,  date:'вс, 7 июня',   type:'lecture', title:'Структуры данных: массивы и связанные списки',                 month:'june', theory:j(['Массивы: хранение в памяти, доступ за O(1), вставка и удаление','Динамические массивы: как массив растёт под капотом при добавлении','Связанный список: узлы и указатели, операции и их сложность','Двусвязный список: обход в обе стороны','Когда массив, когда связный список — таблица сравнения']), tasks:j(['Реализовать LinkedList с методами: add, remove, find, print','Задача: перевернуть связанный список in-place']), hw:'Reverse Linked List (LeetCode #206) — итеративно и рекурсивно.' },
    { num:8,  date:'пн, 8 июня',   type:'lecture', title:'Структуры данных: стек и очередь',                             month:'june', theory:j(['Стек (Stack): принцип LIFO, операции push/pop/peek — O(1)','Применение стека: история браузера, undo/redo, вычисление выражений','Очередь (Queue): принцип FIFO, enqueue/dequeue','Применение очереди: очередь задач, BFS-обходы, буфер','Deque (двусторонняя очередь): когда нужны операции с обоих концов']), tasks:j(['Реализовать стек через массив и через связный список','Задача: Valid Parentheses (LeetCode #20)']), hw:'Implement Queue using Stacks (LeetCode #232) — реализовать очередь из двух стеков.' },
    { num:9,  date:'вт, 9 июня',   type:'lecture', title:'Структуры данных: хэш-таблицы',                                month:'june', theory:j(['Идея хеширования: ключ → индекс за O(1)','Хеш-функции: что делает функцию хорошей','Коллизии: chaining и open addressing — как решается','Словари и хэш-мапы: встроенные реализации в разных языках','Применение: кэширование, поиск, дедупликация, частотный анализ']), tasks:j(['Two Sum (LeetCode #1) — решить с хэш-таблицей','Group Anagrams (LeetCode #49)']), hw:'Longest Substring Without Repeating Characters (LeetCode #3).' },
    { num:10, date:'ср, 10 июня',  type:'lecture', title:'Структуры данных: деревья',                                    month:'june', theory:j(['Дерево: узлы, рёбра, корень, листья, высота, уровни','Бинарное дерево поиска (BST): свойство, вставка, поиск, удаление','Обходы: in-order, pre-order, post-order — рекурсивно и итеративно','Сбалансированные деревья: AVL, Red-Black — зачем (обзор)','Применение деревьев: файловая система, индексы в БД, парсеры']), tasks:j(['Реализовать BST с insert, search, min/max','Maximum Depth of Binary Tree (LeetCode #104)']), hw:'Validate Binary Search Tree (LeetCode #98).' },
    { num:11, date:'чт, 11 июня',  type:'lecture', title:'Git: версионирование и командная работа',                      month:'june', theory:j(['Что такое система контроля версий и зачем она нужна','Основные команды: init, status, add, commit, log, diff','Ветки: branch, checkout, merge, rebase — отличия','Работа с GitHub: remote, push, pull, pull requests, fork','Git Flow: как команды работают с Git в реальных проектах']), tasks:j(['Создать репозиторий на GitHub, сделать 5 осмысленных коммитов','Создать ветку feature/experiment, сделать изменения, открыть PR']), hw:'Написать .gitignore для проекта, разрешить конфликт слияния (конфликт создаётся по инструкции).' },
    { num:12, date:'пт, 12 июня',  type:'lecture', title:'ИИ-инструменты разработчика',                                  month:'june', theory:j(['Как работают LLM: трансформеры, токены, температура — на пальцах','ChatGPT, Claude, DeepSeek: в чём разница, когда что использовать','Промпт-инжиниринг: chain-of-thought, few-shot, ролевые запросы','Claude Code и GitHub Copilot: AI при написании кода — demo','Ограничения ИИ: галлюцинации, устаревшие данные, этика использования']), tasks:j(['Решить алгоритмическую задачу с AI и без — сравнить подходы и скорость','Написать промпт для генерации документации и тестов к функции']), hw:'Использовать AI для дебага и рефакторинга своего кода из предыдущих ДЗ. Описать что улучшилось.' },
    { num:13, date:'сб, 13 июня',  type:'project', title:'Мини-проект: визуализация алгоритмов',                         month:'june', theory:j(['Цель дня: закрепить структуры данных через визуальную программу — видишь каждый шаг алгоритма в реальном времени','Инструменты: анимации шагов, отрисовка графов','BFS и DFS на графе: пошаговая анимация — какие вершины посещены, какие в очереди/стеке, текущий путь','Стек и очередь в действии: визуализация push/pop/enqueue/dequeue с подсвечиванием активного элемента','Сортировки: столбчатая диаграмма где каждый обмен элементов — отдельный кадр анимации']), tasks:j(['Реализовать пошаговую визуализацию BFS на графе из 8–10 вершин','Добавить визуализацию стека или очереди с цветовой индикацией операций','Расширить: добавить интерактивность — кнопки «Следующий шаг» и «Сбросить»']), hw:'Загрузить проект на GitHub с README и GIF-записью работающей визуализации.' },
    { num:14, date:'вс, 14 июня',  type:'insider', title:'Insider Show #1 🎙',                                            month:'june', theory:j(['Живая встреча с действующим сотрудником IT-компании (сюрприз!)','Карьерный путь гостя: как попал в IT, что было сложно','Как устроена работа в IT-компании изнутри: команды, процессы, культура','Что конкретно смотрят при найме джунов — реальные критерии','Советы по подготовке к первому техническому собеседованию']), tasks:j(['Q&A с гостем — задай вопросы напрямую в прямом эфире']), hw:'Записать 3 главных инсайта из встречи и переосмыслить личный план обучения с учётом услышанного.' },
    { num:15, date:'пн, 15 июня',  type:'lecture', title:'Тайм и таск-менеджмент',                                       month:'june', theory:j(['Техника Pomodoro: 25/5, почему работает и как адаптировать','GTD (Getting Things Done): сбор, обработка, планирование, обзор','Kanban: визуализация потока задач, WIP-лимиты, непрерывный поток','Scrum: спринты, ретроспективы, стенд-апы — как применять в учёбе','Инструменты: Notion, Google Sheets, Trello, Прочие']), tasks:j(['Составить личную систему задач в Notion или Obsidian','Декомпозировать итоговый проект лагеря на небольшие задачи']), hw:'Вести учёт задач в выбранной системе 1 неделю. На следующем созвоне — поделиться что получилось.' },
    { num:16, date:'вт, 16 июня',  type:'lecture', title:'Обзор языков и фреймворков',                                   month:'june', theory:j(['Карта языков программирования: Python, JavaScript/TypeScript, Go, Java, C++, Rust, Swift, Kotlin','Что за что: системное, веб, мобайл, ML, embedded — кто где применяется','Фреймворки: React, Vue (Frontend) / Django, FastAPI, Spring (Backend)','Рынок труда 2026: что чаще всего ищут в вакансиях Junior']), tasks:j(['Изучить 2 вакансии по каждому треку, выписать повторяющиеся требования']), hw:'Написать мини-сравнение (150 слов): чем языки программирования отличаются и как выбрать первый.' },
    { num:17, date:'ср, 17 июня',  type:'lecture', title:'IT-тренды и влияние ИИ, SQL ч1',                                month:'june', theory:j(['Топ-тренды 2026: Generative AI, Cloud Native, кибербезопасность, edge computing','Как ИИ меняет работу разработчика: что автоматизируется, что остаётся людям','Перспективы трека Frontend, Backend, ML/AI, DevOps, Аналитики на 3–5 лет','Новые профессии: AI Engineer, Prompt Engineer, MLOps — что это','Как строить карьеру в эпоху быстрых изменений']), tasks:j(['Найти 3 IT-тренда не из списка занятия, объяснить своими словами']), hw:'Написать (200–300 слов): зачем тебе IT и как выбранный трек вписывается в тренды.' },
    { num:18, date:'чт, 18 июня',  type:'lecture', title:'Тестирование, комментарии и документация, SQL ч2',              month:'june', theory:j(['Зачем тестировать код: стоимость бага в продакшне vs на этапе разработки','Типы тестов: unit, integration, e2e — что тестировать на каком уровне','Принципы написания тестов: AAA (Arrange, Act, Assert)','TDD (Test-Driven Development): красный → зелёный → рефакторинг','Когда и зачем писать комментарии: self-documenting code vs необходимый контекст','Документация функций и модулей: docstrings, JSDoc — структура и примеры','README как лицо проекта: что должно быть, чтобы другой разработчик сразу понял суть']), tasks:j(['Написать тесты для функций из предыдущих занятий','Добавить docstring/JSDoc-документацию к своим функциям — по шаблону']), hw:'Написать набор тестов + полноценный README к своему проекту с примерами, установкой и описанием.' },
    { num:19, date:'пт, 19 июня',  type:'lecture', title:'Основы баз данных и SQL ч3',                                    month:'june', theory:j(['Что такое база данных: зачем нужна, как приложение с ней работает','Реляционная модель: таблицы, первичные и внешние ключи, нормализация','SQL: SELECT, WHERE, ORDER BY, GROUP BY, HAVING — примеры','JOIN: INNER, LEFT, RIGHT — наглядно на реальных примерах','NoSQL vs SQL: MongoDB, Redis — когда что выбирать']), tasks:j(['Написать 5 SQL-запросов разной сложности в SQLiteOnline','Спроектировать схему БД для Twitter: таблицы, связи']), hw:'Написать SQL-запрос с 2 JOIN, GROUP BY и HAVING.' },
    { num:20, date:'сб, 20 июня',  type:'lecture', title:'Сети и REST API',                                              month:'june', theory:j(['Как работает интернет: DNS, IP, TCP/UDP — путь запроса','HTTP: методы (GET, POST, PUT, DELETE, PATCH), коды ответов, заголовки','REST API: принципы, ресурсы, CRUD, идемпотентность','Работа с API: отправка запросов, обработка JSON-ответов, ошибки','Аутентификация: API-ключи, Bearer-токены, OAuth 2.0 — обзор']), tasks:j(['Написать скрипт для получения данных с публичного API (OpenWeather или GitHub API)']), hw:'Добавить в скрипт обработку ошибок, rate-limiting и сохранение результата в JSON-файл.' },
    { num:21, date:'вс, 21 июня',  type:'org',     title:'Выбор трека и план на июль',                                   month:'june', theory:j(['Финальный разбор треков: Frontend, Backend, ML·AI, DevOps, Аналитика данных','Что конкретно ждёт в июле по каждому направлению','Личный созвон с ментором: обсуждение и закрепление выбора трека','Критерии выбора: интерес, рынок, твои сильные стороны']), tasks:j(['Написать ментору финальный выбор трека с обоснованием (3–5 предложений)']), hw:'Составить план на июль: 4 цели на каждую неделю + итоговая цель месяца.' },
    { num:22, date:'вс, 22 июня',  type:'lecture', title:'Алгоритмы: сортировки и поиск',                               month:'june', theory:j(['Пузырьковая сортировка: наглядно, O(n²), почему учат всех','Сортировка слиянием (Merge Sort): "разделяй и властвуй", O(n log n)','Быстрая сортировка (Quick Sort): pivot, рекурсия, худший/лучший случай','Встроенные сортировки в языках: как работают под капотом','Бинарный поиск: требования к массиву, алгоритм, O(log n)']), tasks:j(['Реализовать Merge Sort с нуля, объяснить каждый шаг','Binary Search (LeetCode #704)']), hw:'Search in Rotated Sorted Array (LeetCode #33).' },
    { num:23, date:'вт, 23 июня',  type:'lecture', title:'Паттерны алгоритмических задач',                              month:'june', theory:j(['Sliding Window: зачем и когда применять, шаблон решения','Two Pointers: задачи на отсортированных массивах и строках','Fast & Slow Pointers: обнаружение цикла в связном списке','Рекурсия: базовый случай, стек вызовов, мемоизация','Как решать задачи на собеседовании: think aloud, edge cases, тесты']), tasks:j(['Maximum Sum Subarray (алгоритм Кадане)','Linked List Cycle (LeetCode #141)']), hw:'Longest Substring Without Repeating Characters (LeetCode #3) — sliding window и brute force.' },
    { num:24, date:'ср, 24 июня',  type:'lecture', title:'Кибербезопасность для разработчика',                          month:'june', theory:j(['Зачем каждому разработчику знать основы security','OWASP Top 10: SQL-инъекции, XSS, broken auth, IDOR — разбор','Хеширование паролей: bcrypt, salt — почему не MD5 и не SHA1','HTTPS, TLS: как работает шифрование в двух словах','Безопасный код: валидация ввода, least privilege, secrets management']), tasks:j(['Найти SQL-инъекцию в примере кода и написать исправленную версию','Написать функцию безопасного хеширования пароля с солью']), hw:'Изучить OWASP Top 10 по 2 уязвимостям на выбор и написать краткое резюме.' },
    { num:25, date:'чт, 25 июня',  type:'insider', title:'Insider Show #2 🎙',                                            month:'june', theory:j(['Второй гость из IT-компании (сюрприз — другое направление!)','Карьерный путь: как гость нашёл своё направление в IT','Реалии работы: карьерный рост, зарплаты, удалёнка, релокация','Технические собеседования изнутри: что спрашивают, типичные ошибки','Открытый Q&A — задавай вопросы по своему треку']), tasks:j(['Q&A с гостем — сравни с инсайтами первого Insider Show']), hw:'Обновить личный план обучения с учётом двух Insider Show. Что изменил(а)?' },
    { num:26, date:'пт, 26 июня',  type:'lecture', title:'Soft skills: команда, фидбек, рост',                          month:'june', theory:j(['Как работают IT-команды: роли (PM, Dev, QA, Design), Agile-церемонии','Как давать конструктивный фидбек коллеге — модель SBI','Как просить о помощи: rubber duck debugging, когда звать ментора','Документирование кода: docstrings, README, комментарии — когда нужны','Синдром самозванца в IT: откуда берётся и как с ним работать']), tasks:j(['Провести код-ревью решения партнёра по 3 критериям: читаемость, корректность, эффективность']), hw:'Написать подробный README к своему CLI-проекту с примерами использования.' },
    { num:27, date:'сб, 27 июня',  type:'lecture', title:'Как учиться программированию',                                month:'june', theory:j(['Активное vs пассивное обучение: почему читать код ≠ уметь писать','Метод Фейнмана применительно к алгоритмам и концепциям','Ресурсы: LeetCode, CS50, roadmap.sh, GitHub, YouTube, документация','Публичное портфолио: GitHub-профиль, LinkedIn, личный сайт — что и зачем','Как ставить цели в программировании: OKR для разработчика']), tasks:j(['Оформить GitHub-профиль: README, закреплённые репозитории, описание','Заполнить LinkedIn: образование, навыки, пет-проекты']), hw:'Написать пост в чат лагеря: что ты уже умеешь, куда идёшь, чему научился за июнь.' },
    { num:28, date:'вс, 28 июня',  type:'project', title:'Командный проект: день работы',                               month:'june', theory:j(['Кейс в портфолио','Практический день: командная разработка в группе','Git collaboration: форки, ветки, PR, code review в команде','Декомпозиция задач и распределение ролей внутри команды','Demo в формате 5-7 минут: что сделали, что не успели, почему','Фидбек от ментора по архитектуре и процессу']), tasks:j(['Реализовать минимальный MVP командного проекта (тему согласуй с ментором)','Провести короткую демонстрацию для всех участников']), hw:'Написать post-mortem: что получилось хорошо, что улучшить, что сделать иначе.' },
    { num:29, date:'пн, 29 июня',  type:'lecture', title:'Резюме IT-джуна: пишем первую версию и начинаем откликаться', month:'june', theory:j(['Структура IT-резюме: что включать, что убирать','Как описывать учебные и пет-проекты без коммерческого опыта','Что рекрутер смотрит за первые 10 секунд: ATS, keywords, структура','Сопроводительное письмо: нужно ли и как написать сильное','LinkedIn: ключевые слова, About Me, нетворкинг','Первые отклики: как выбирать вакансии джуну и что писать в сопроводительном','Анализ фидбека от компаний: как читать отказы и итерационно улучшать резюме','Поиск первой работы через оффлайн']), tasks:j(['Написать первый черновик резюме по шаблону (шаблон на платформе)','Откликнуться на 3 вакансии — зафиксировать результат в таблице']), hw:'Отправить черновик резюме ментору. Следующие 2 месяца будем дорабатывать его итерационно — финальная версия с разбором ментора в августе.' },
    { num:30, date:'вт, 30 июня',  type:'org',     title:'Итоги июня: разбор, план на июль',                            month:'june', theory:j(['Групповой созвон: что освоили за месяц — структурированный итог','Анонс программы июля по каждому треку','Мотивационный блок: вспомнить зачем ты здесь, сверить с целями']), tasks:j(['Q&A по всем материалам июня — спрашивай всё что не понял']), hw:'Составить личный план на июль: 4 конкретные цели, метрики успеха, дедлайны по неделям.' },
  ]
  events.forEach(e => {
    const isMeeting = ['lecture', 'org', 'intro'].includes(e.type)
    e.meeting_time = isMeeting ? '21:00' : ''
    e.meeting_link = isMeeting ? `https://zoom.us/j/kiro2026${String(e.num).padStart(2, '0')}` : ''
    insEvent.run(e)
  })

  // Library days — mirrors schedule, 30 June days
  const insDay = db.prepare(`
    INSERT INTO library_days (day_number, date_label, title, month, week_name, status)
    VALUES (@num, @date, @title, @month, @week, @status)
  `)
  const juneTitles = [
    'Вводное занятие: старт лагеря',
    'Основы программирования: переменные, типы, условия',
    'Основы программирования: циклы, функции, коллекции',
    'Алгоритмическое мышление и Big O',
    'Дискретная математика: логика и множества',
    'Дискретная математика: графы и алгоритмы',
    'Структуры данных: массивы и связанные списки',
    'Структуры данных: стек и очередь',
    'Структуры данных: хэш-таблицы',
    'Структуры данных: деревья',
    'Git: версионирование и командная работа',
    'ИИ-инструменты разработчика',
    'Мини-проект: визуализация алгоритмов',
    'Insider Show #1 🎙',
    'Тайм и таск-менеджмент',
    'Обзор языков и фреймворков',
    'IT-тренды и влияние ИИ, SQL ч1',
    'Тестирование, комментарии и документация, SQL ч2',
    'Основы баз данных и SQL ч3',
    'Сети и REST API',
    'Выбор трека и план на июль',
    'Алгоритмы: сортировки и поиск',
    'Паттерны алгоритмических задач',
    'Кибербезопасность для разработчика',
    'Insider Show #2 🎙',
    'Soft skills: команда, фидбек, рост',
    'Как учиться программированию',
    'Командный проект: день работы',
    'Резюме IT-джуна: пишем первую версию и начинаем откликаться',
    'Итоги июня: разбор, план на июль',
  ]
  const weekOf = (n) => n <= 7 ? 'Неделя 1 · 1–7 июня' : n <= 14 ? 'Неделя 2 · 8–14 июня' : n <= 21 ? 'Неделя 3 · 15–21 июня' : n <= 28 ? 'Неделя 4 · 22–28 июня' : 'Неделя 5 · 29–30 июня'
  juneTitles.forEach((title, i) => {
    const num = i + 1
    insDay.run({ num, date: `${num} июня`, title, month: 'june', week: weekOf(num), status: 'locked' })
  })

  // Tasks
  const insTask = db.prepare(`
    INSERT INTO tasks (title, description, week, difficulty, deadline)
    VALUES (@title, @desc, @week, @diff, @deadline)
  `)
  const taskRows = [
    { title:'Написать функцию find_second_max(arr) без sort()',           desc:'',  week:1,  diff:'easy',   deadline:'2 июня' },
    { title:'Решить Two Sum на LeetCode #1',                              desc:'',  week:1,  diff:'easy',   deadline:'2 июня' },
    { title:'Реализовать MinStack с getMin() за O(1)',                   desc:'',  week:1,  diff:'medium', deadline:'3 июня' },
    { title:'Реализовать LRU Cache (LeetCode #146)',                      desc:'',  week:1,  diff:'medium', deadline:'4 июня' },
    { title:'Обход дерева: in-order итеративно, без рекурсии',           desc:'',  week:1,  diff:'medium', deadline:'5 июня' },
    { title:'Group Anagrams — LeetCode #49',                              desc:'',  week:1,  diff:'medium', deadline:'4 июня' },
    { title:'Valid Parentheses — LeetCode #20',                           desc:'',  week:1,  diff:'easy',   deadline:'3 июня' },
    { title:'Настроить Git-репозиторий, сделать первый коммит',          desc:'',  week:2,  diff:'easy',   deadline:'9 июня' },
    { title:'Создать Dockerfile для Python Flask-приложения',             desc:'',  week:2,  diff:'medium', deadline:'11 июня' },
    { title:'Bash-скрипт: автоматизация бэкапов с датой в имени файла', desc:'',  week:2,  diff:'hard',   deadline:'10 июня' },
    { title:'Проект недели #1: CLI-инструмент с Git',                    desc:'',  week:2,  diff:'hard',   deadline:'14 июня' },
    { title:'Написать конспект по своему треку (выбор + план)',           desc:'',  week:3,  diff:'easy',   deadline:'21 июня' },
    { title:'Составить резюме черновик',                                  desc:'В конце лагеря — финальная версия', week:12, diff:'medium', deadline:'31 авг' },
    { title:'Командный проект: питч идеи и MVP',                         desc:'',  week:6,  diff:'hard',   deadline:'Июль' },
    { title:'Итоговый проект: полноценный продукт в портфолио',          desc:'',  week:11, diff:'hard',   deadline:'31 авг' },
  ]
  taskRows.forEach(t => insTask.run(t))

  // Announcements
  const insAnn = db.prepare(`
    INSERT INTO announcements (title, text, icon, published_at) VALUES (@title, @text, @icon, @date)
  `)
  ;[
    { title:'Лагерь стартует 1 июня!', text:'Дорогие участники! До старта лагеря осталось совсем немного. В этот день в 19:00 пройдёт организационный созвон — не пропусти. Ссылка будет в расписании.', icon:'🏕️', date:'2026-05-20' },
    { title:'Платформа готова к работе', text:'Образовательная платформа готова. Здесь будут все материалы, расписание, задания и твой прогресс. Добавь страницу в закладки.', icon:'📚', date:'2026-05-18' },
    { title:'Первый Insider Show — 15 июня', text:'15 июня в 19:00 состоится первый Insider Show с Ильёй Новицким — RL-разработчик в Яндекс Поиске, ассистент курсов Advanced ML в ИТМО. Тема: как попасть в ML в BigTech.', icon:'🎙️', date:'2026-05-15' },
  ].forEach(a => insAnn.run(a))

  // News
  const insNews = db.prepare('INSERT INTO news (title, text, published_at) VALUES (?, ?, ?)')
  ;[
    { title:'Лагерь стартует 1 июня!', text:'Дорогие участники! Платформа готова, расписание загружено. Первый день — организационный созвон в 19:00. Добро пожаловать в KIRO IT Summer Camp 2026!', date:'2026-05-28' },
    { title:'Как пользоваться платформой', text:'В разделе «Расписание» — программа лагеря по дням, теория и ДЗ. В «Заданиях» — ссылки на папки с домашними работами. В «Библиотеке знаний» — материалы после проведения каждого занятия. Удачи!', date:'2026-05-27' },
  ].forEach(n => insNews.run(n.title, n.text, n.date))

  // Demo user
  const hash = bcrypt.hashSync('demo1234', 10)
  const userRes = db.prepare(`
    INSERT INTO users (nickname, name, email, password_hash, points, streak, completed_tasks, current_week)
    VALUES ('demo', 'Demo User', 'demo@kiro.camp', ?, 840, 4, 5, 1)
  `).run(hash)

  // Assign all tasks to demo user
  const defaultStatuses = ['done','done','done','active','active','done','done','locked','locked','locked','locked','locked','locked','locked','locked']
  const allTasks = db.prepare('SELECT id FROM tasks ORDER BY id').all()
  const insUT = db.prepare('INSERT OR IGNORE INTO user_tasks (user_id, task_id, status) VALUES (?, ?, ?)')
  allTasks.forEach((t, i) => insUT.run(userRes.lastInsertRowid, t.id, defaultStatuses[i] || 'locked'))

  console.log('✅ Database seeded')
}

seed()

// ── Migrations ──────────────────────────────────────────────────────────────────
function migrate() {
  const schemaVersion = db.pragma('user_version', { simple: true })

  // Migration 1: Update meeting times from 20:00 to 21:00
  if (schemaVersion < 1) {
    try {
      db.prepare('UPDATE schedule SET meeting_time = ? WHERE meeting_time = ?').run('21:00', '20:00')
      db.pragma('user_version = 1')
      console.log('✅ Migration 1 completed: Updated meeting times to 21:00')
    } catch (err) {
      console.error('❌ Migration 1 failed:', err.message)
    }
  }

  // Migration 2: Append SQL part labels to days 17, 18, 19 titles
  if (schemaVersion < 2) {
    try {
      const titleUpdates = [
        [17, 'IT-тренды и влияние ИИ, SQL ч1'],
        [18, 'Тестирование, комментарии и документация, SQL ч2'],
        [19, 'Основы баз данных и SQL ч3'],
      ]
      const updSchedule = db.prepare('UPDATE schedule SET title = ? WHERE day_num = ?')
      const updLibrary = db.prepare('UPDATE library_days SET title = ? WHERE day_number = ?')
      titleUpdates.forEach(([num, title]) => {
        updSchedule.run(title, num)
        updLibrary.run(title, num)
      })
      db.pragma('user_version = 2')
      console.log('✅ Migration 2 completed: Updated day 17/18/19 titles with SQL labels')
    } catch (err) {
      console.error('❌ Migration 2 failed:', err.message)
    }
  }

  // Migration 3: add tracks/description columns + July 1 sessions
  if (schemaVersion < 3) {
    try {
      const cols = db.prepare("PRAGMA table_info(schedule)").all().map(c => c.name)
      if (!cols.includes('tracks'))      db.prepare("ALTER TABLE schedule ADD COLUMN tracks TEXT DEFAULT '[]'").run()
      if (!cols.includes('description')) db.prepare("ALTER TABLE schedule ADD COLUMN description TEXT DEFAULT ''").run()

      // Fix schedule: Insider Show #2 должен быть на day 25, не на 21
      const existing21 = db.prepare("SELECT type FROM schedule WHERE day_num=21 AND month='june'").get()
      if (existing21 && existing21.type === 'insider') {
        db.prepare("UPDATE schedule SET day_num=122 WHERE day_num=21 AND month='june' AND type='insider'").run()
        db.prepare("UPDATE schedule SET day_num=123 WHERE day_num=22 AND month='june'").run()
        db.prepare("UPDATE schedule SET day_num=124 WHERE day_num=23 AND month='june'").run()
        db.prepare("UPDATE schedule SET day_num=125 WHERE day_num=24 AND month='june'").run()
        db.prepare("UPDATE schedule SET day_num=21  WHERE day_num=123 AND month='june'").run()
        db.prepare("UPDATE schedule SET day_num=22  WHERE day_num=124 AND month='june'").run()
        db.prepare("UPDATE schedule SET day_num=23  WHERE day_num=125 AND month='june'").run()
        db.prepare("UPDATE schedule SET day_num=25  WHERE day_num=122 AND month='june'").run()
      }

      // Add July 1 sessions if not present
      const julyCount = db.prepare("SELECT COUNT(*) as c FROM schedule WHERE month='july'").get().c
      if (julyCount === 0) {
        const ins = db.prepare(`INSERT INTO schedule (day_num, date_label, type, title, theory, tasks, hw, month, meeting_time, tracks, description) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        ins.run(1,'ср, 1 июля','lecture','Основы Python','[]','[]','','july','20:00','["ML","Аналитика"]','Повторяем базовый синтаксис Python: типы данных, циклы, функции. Анонс библиотек для последующей работы: numpy, pandas, matplotlib, seaborn, scikit-learn — с ними будем работать на треках аналитики и машинного обучения.')
        ins.run(1,'ср, 1 июля','lecture','Основы HTML','[]','[]','','july','20:30','["Frontend"]','Структура HTML-документа, семантические теги, формы и таблицы. Пишем первую страницу с нуля.')
        ins.run(1,'ср, 1 июля','lecture','Обзор Python vs Go','[]','[]','','july','21:00','["Backend"]','Сравниваем два популярных бэкенд-языка: синтаксис, типизация, экосистема, производительность.')
        ins.run(1,'ср, 1 июля','lecture','Основы информационной безопасности','[]','[]','','july','21:30','["Кибербезопасность"]','CIA-триада, угрозы и атаки, модели нарушителя. Обзор направлений: AppSec, сети, криптография, реагирование на инциденты.')
      }

      db.pragma('user_version = 3')
      console.log('✅ Migration 3 completed: tracks/description columns + July sessions')
    } catch (err) {
      console.error('❌ Migration 3 failed:', err.message)
    }
  }

  // Migration 4: refine July 1 session titles/descriptions
  if (schemaVersion < 4) {
    try {
      db.prepare("UPDATE schedule SET title='Основы Python', description=? WHERE month='july' AND (title='Основы Python: вспоминаем' OR title='Основы Python')")
        .run('Повторяем базовый синтаксис Python: типы данных, циклы, функции. Анонс библиотек для последующей работы: numpy, pandas, matplotlib, seaborn, scikit-learn — с ними будем работать на треках аналитики и машинного обучения.')
      db.prepare("UPDATE schedule SET description=? WHERE month='july' AND title='Обзор Python vs Go'")
        .run('Сравниваем два популярных бэкенд-языка: синтаксис, типизация, экосистема, производительность.')
      db.pragma('user_version = 4')
      console.log('✅ Migration 4 completed: refined July session texts')
    } catch (err) {
      console.error('❌ Migration 4 failed:', err.message)
    }
  }

  // Migration 5: add July 2 sessions
  if (schemaVersion < 5) {
    try {
      const july2Count = db.prepare("SELECT COUNT(*) as c FROM schedule WHERE month='july' AND day_num=2").get().c
      if (july2Count === 0) {
        const ins = db.prepare(`INSERT INTO schedule (day_num, date_label, type, title, theory, tasks, hw, month, meeting_time, tracks, description) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        ins.run(2,'чт, 2 июля','lecture','Операционные системы','[]','[]','','july','20:00','["Кибербезопасность"]','Основы устройства ОС: процессы, память, файловая система, права доступа — база для понимания атак и защиты.')
        ins.run(2,'чт, 2 июля','lecture','Комбинаторика и основы теории вероятностей','[]','[]','','july','20:30','["Аналитика"]','Считаем количество вариантов: перестановки, сочетания, размещения. Основы вероятности: события, вероятность события, независимость.')
        ins.run(2,'чт, 2 июля','lecture','Введение в ML','[]','[]','','july','21:00','["ML"]','Что такое машинное обучение, какие бывают типы задач, чем ML отличается от классического программирования.')
        ins.run(2,'чт, 2 июля','lecture','Архитектура веб-приложения','[]','[]','','july','21:30','["Backend"]','Из чего состоит веб-приложение: клиент, сервер, база данных. Как компоненты взаимодействуют друг с другом.')
      }
      db.pragma('user_version = 5')
      console.log('✅ Migration 5 completed: added July 2 sessions')
    } catch (err) {
      console.error('❌ Migration 5 failed:', err.message)
    }
  }

  // Migration 6: fix July 2 session times
  if (schemaVersion < 6) {
    try {
      const upd = db.prepare("UPDATE schedule SET meeting_time=? WHERE month='july' AND day_num=2 AND title=?")
      upd.run('20:00', 'Операционные системы')
      upd.run('20:30', 'Комбинаторика и основы теории вероятностей')
      upd.run('21:00', 'Введение в ML')
      upd.run('21:30', 'Архитектура веб-приложения')
      db.pragma('user_version = 6')
      console.log('✅ Migration 6 completed: fixed July 2 session times')
    } catch (err) {
      console.error('❌ Migration 6 failed:', err.message)
    }
  }

  // Migration 7: add July 3 session (LeetCode practice, all tracks)
  if (schemaVersion < 7) {
    try {
      const july3Count = db.prepare("SELECT COUNT(*) as c FROM schedule WHERE month='july' AND day_num=3").get().c
      if (july3Count === 0) {
        const ins = db.prepare(`INSERT INTO schedule (day_num, date_label, type, title, theory, tasks, hw, month, meeting_time, tracks, description) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        ins.run(3,'пт, 3 июля','lecture','Нарешиваем LeetCode','[]','[]','','july','20:00','["Frontend","Backend","Аналитика","ML","Кибербезопасность"]','Будем решать классические задачи с алгоритмической секции собеседований в БигТех.')
      }
      db.pragma('user_version = 7')
      console.log('✅ Migration 7 completed: added July 3 LeetCode session')
    } catch (err) {
      console.error('❌ Migration 7 failed:', err.message)
    }
  }

  // Migration 8: add July 4 sessions
  if (schemaVersion < 8) {
    try {
      const july4Count = db.prepare("SELECT COUNT(*) as c FROM schedule WHERE month='july' AND day_num=4").get().c
      if (july4Count === 0) {
        const ins = db.prepare(`INSERT INTO schedule (day_num, date_label, type, title, theory, tasks, hw, month, meeting_time, tracks, description) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        ins.run(4,'сб, 4 июля','lecture','Компьютерные сети: основы','[]','[]','','july','21:30','["Кибербезопасность"]','Как устроена передача данных в сети: модель OSI/TCP-IP, IP-адреса, порты, протоколы TCP/UDP, DNS, HTTP/HTTPS.')
        ins.run(4,'сб, 4 июля','lecture','Библиотека NumPy','[]','[]','','july','22:00','["Аналитика","ML"]','Основы работы с массивами NumPy: создание, индексация, векторизованные операции, broadcasting.')
        ins.run(4,'сб, 4 июля','lecture','Базы данных: SQL и ORM','[]','[]','','july','22:30','["Backend"]','Реляционные базы данных, язык SQL и ORM — как абстракция над SQL в коде приложения.')
      }
      db.pragma('user_version = 8')
      console.log('✅ Migration 8 completed: added July 4 sessions')
    } catch (err) {
      console.error('❌ Migration 8 failed:', err.message)
    }
  }

  // Migration 9: fix July 4 session times
  if (schemaVersion < 9) {
    try {
      const upd = db.prepare("UPDATE schedule SET meeting_time=? WHERE month='july' AND day_num=4 AND title=?")
      upd.run('21:30', 'Компьютерные сети: основы')
      upd.run('22:00', 'Библиотека NumPy')
      upd.run('22:30', 'Базы данных: SQL и ORM')
      db.pragma('user_version = 9')
      console.log('✅ Migration 9 completed: fixed July 4 session times')
    } catch (err) {
      console.error('❌ Migration 9 failed:', err.message)
    }
  }

  // Migration 10: add profile fields to users (bio, position, birthday) — additive only, no data loss
  if (schemaVersion < 10) {
    try {
      const cols = db.prepare("PRAGMA table_info(users)").all().map(c => c.name)
      if (!cols.includes('bio'))      db.prepare("ALTER TABLE users ADD COLUMN bio TEXT DEFAULT ''").run()
      if (!cols.includes('position')) db.prepare("ALTER TABLE users ADD COLUMN position TEXT DEFAULT ''").run()
      if (!cols.includes('birthday')) db.prepare("ALTER TABLE users ADD COLUMN birthday TEXT DEFAULT ''").run()
      db.pragma('user_version = 10')
      console.log('✅ Migration 10 completed: added bio/position/birthday columns to users')
    } catch (err) {
      console.error('❌ Migration 10 failed:', err.message)
    }
  }

  // Migration 11: add avatar_url to users — additive only, no data loss
  if (schemaVersion < 11) {
    try {
      const cols = db.prepare("PRAGMA table_info(users)").all().map(c => c.name)
      if (!cols.includes('avatar_url')) db.prepare("ALTER TABLE users ADD COLUMN avatar_url TEXT DEFAULT ''").run()
      db.pragma('user_version = 11')
      console.log('✅ Migration 11 completed: added avatar_url column to users')
    } catch (err) {
      console.error('❌ Migration 11 failed:', err.message)
    }
  }

  // Migration 12: add posts table (Стена) — additive only, no data loss
  if (schemaVersion < 12) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS posts (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id    INTEGER NOT NULL,
          text       TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `)
      db.pragma('user_version = 12')
      console.log('✅ Migration 12 completed: added posts table')
    } catch (err) {
      console.error('❌ Migration 12 failed:', err.message)
    }
  }

  // Migration 13: add post_reactions + post_comments (Стена) — additive only, no data loss
  if (schemaVersion < 13) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS post_reactions (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          post_id    INTEGER NOT NULL,
          user_id    INTEGER NOT NULL,
          reaction   TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE(post_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS post_comments (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          post_id    INTEGER NOT NULL,
          user_id    INTEGER NOT NULL,
          text       TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `)
      db.pragma('user_version = 13')
      console.log('✅ Migration 13 completed: added post_reactions and post_comments tables')
    } catch (err) {
      console.error('❌ Migration 13 failed:', err.message)
    }
  }

  // Migration 14: социальная сеть — подписки, личные сообщения, уведомления,
  // картинки в постах. Строго additive: только CREATE TABLE IF NOT EXISTS и
  // ALTER TABLE ADD COLUMN. Таблица users не изменяется — учётные данные целы.
  if (schemaVersion < 14) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS follows (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          follower_id  INTEGER NOT NULL,
          following_id INTEGER NOT NULL,
          created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (follower_id)  REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE(follower_id, following_id)
        );
        CREATE INDEX IF NOT EXISTS idx_follows_follower  ON follows(follower_id);
        CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);

        CREATE TABLE IF NOT EXISTS messages (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          sender_id    INTEGER NOT NULL,
          recipient_id INTEGER NOT NULL,
          text         TEXT NOT NULL,
          read_at      DATETIME,
          created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (sender_id)    REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_messages_pair ON messages(sender_id, recipient_id, id);
        CREATE INDEX IF NOT EXISTS idx_messages_inbox ON messages(recipient_id, read_at);

        CREATE TABLE IF NOT EXISTS notifications (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id    INTEGER NOT NULL,
          actor_id   INTEGER,
          type       TEXT NOT NULL,
          post_id    INTEGER,
          preview    TEXT DEFAULT '',
          read_at    DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id)  REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (post_id)  REFERENCES posts(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read_at, id);
      `)

      const postCols = db.prepare("PRAGMA table_info(posts)").all().map(c => c.name)
      if (!postCols.includes('image_url')) {
        db.prepare("ALTER TABLE posts ADD COLUMN image_url TEXT DEFAULT ''").run()
      }

      db.pragma('user_version = 14')
      console.log('✅ Migration 14 completed: follows, messages, notifications, posts.image_url')
    } catch (err) {
      console.error('❌ Migration 14 failed:', err.message)
    }
  }

  // Migration 15: разблокируем август — добавляем занятие 1 августа (для всех
  // треков сразу, поэтому tracks оставляем пустым массивом)
  if (schemaVersion < 15) {
    try {
      const augustCount = db.prepare("SELECT COUNT(*) as c FROM schedule WHERE month='august' AND day_num=1").get().c
      if (augustCount === 0) {
        const ins = db.prepare(`INSERT INTO schedule (day_num, date_label, type, title, theory, tasks, hw, month, meeting_time, tracks, description) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        ins.run(1, 'сб, 1 августа', 'lecture', 'Резюме: шаблон, ред- и грин-флаги', '[]', '[]', '', 'august', '20:00', '[]', 'Дорабатываем резюме до финальной версии: разбираем структуру под ATS, шаблон LaTeX и главные ред- и грин-флаги, которые видит рекрутер.')
      }

      const libDayCount = db.prepare("SELECT COUNT(*) as c FROM library_days WHERE month='august' AND day_number=1").get().c
      if (libDayCount === 0) {
        db.prepare(`INSERT INTO library_days (day_number, date_label, title, month, week_name, status) VALUES (?,?,?,?,?,?)`)
          .run(1, '1 августа', 'Резюме: шаблон, ред- и грин-флаги', 'august', 'Август · карьера', 'open')
      }

      db.pragma('user_version = 15')
      console.log('✅ Migration 15 completed: added August 1 session (Резюме: шаблон, ред- и грин-флаги)')
    } catch (err) {
      console.error('❌ Migration 15 failed:', err.message)
    }
  }

  // Migration 16: добавляем занятие 11 августа (для всех треков сразу)
  if (schemaVersion < 16) {
    try {
      const augustCount = db.prepare("SELECT COUNT(*) as c FROM schedule WHERE month='august' AND day_num=11").get().c
      if (augustCount === 0) {
        const ins = db.prepare(`INSERT INTO schedule (day_num, date_label, type, title, theory, tasks, hw, month, meeting_time, tracks, description) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        ins.run(11, 'вт, 11 августа', 'lecture', 'Самопрезентация на собеседовании', '[]', '[]', '', 'august', '20:00', '[]', 'Как рассказывать о себе на собеседовании: методики (Present-Past-Future, STAR, Elevator Pitch), структура ответа, red и green флаги, разбор примеров.')
      }

      const libDayCount = db.prepare("SELECT COUNT(*) as c FROM library_days WHERE month='august' AND day_number=11").get().c
      if (libDayCount === 0) {
        db.prepare(`INSERT INTO library_days (day_number, date_label, title, month, week_name, status) VALUES (?,?,?,?,?,?)`)
          .run(11, '11 августа', 'Самопрезентация на собеседовании', 'august', 'Август · карьера', 'open')
      }

      db.pragma('user_version = 16')
      console.log('✅ Migration 16 completed: added August 11 session (Самопрезентация на собеседовании)')
    } catch (err) {
      console.error('❌ Migration 16 failed:', err.message)
    }
  }

  // Migration 17: уникальный индекс на nickname — нужен для самостоятельной
  // регистрации (логин = nickname), чтобы два пользователя не могли занять
  // один и тот же логин. Additive, данные не трогает.
  if (schemaVersion < 17) {
    try {
      db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_nickname ON users(nickname)').run()
      db.pragma('user_version = 17')
      console.log('✅ Migration 17 completed: added unique index on users.nickname')
    } catch (err) {
      console.error('❌ Migration 17 failed (вероятно есть дубли nickname в текущих данных):', err.message)
    }
  }

  // Migration 18: признаки участия в лагерях 2026.
  // Строго additive: ALTER TABLE ADD COLUMN не переписывает существующие
  // строки — логины, пароли и остальные поля остаются нетронутыми, а всем
  // текущим пользователям новые колонки проставляются в 0 (false) из DEFAULT.
  // Каждая колонка добавляется отдельно, чтобы повторный запуск на частично
  // применённой схеме не ронял миграцию целиком.
  if (schemaVersion < 18) {
    const addColumn = (name) => {
      const exists = db.prepare('PRAGMA table_info(users)').all().some(c => c.name === name)
      if (exists) return
      db.prepare(`ALTER TABLE users ADD COLUMN ${name} INTEGER NOT NULL DEFAULT 0`).run()
    }
    try {
      addColumn('is_summer_camp_2026')
      addColumn('is_autumn_camp_2026')
      db.pragma('user_version = 18')
      const total = db.prepare('SELECT COUNT(*) AS c FROM users').get().c
      console.log(`✅ Migration 18 completed: added is_summer_camp_2026 / is_autumn_camp_2026 (false у всех ${total} пользователей)`)
    } catch (err) {
      console.error('❌ Migration 18 failed:', err.message)
    }
  }

  // Migration 19: еженедельные созвоны осеннего лагеря.
  // Два новых объекта, существующие таблицы не трогаются:
  //   call_sessions — 12 наборов (сентябрь/октябрь/ноябрь по 4), у каждого
  //                   свой признак «открыт для записи»;
  //   call_slots    — часовые слоты внутри набора: дата + час начала и
  //                   ссылка на забронировавшего пользователя (NULL = свободен).
  // Уникальный индекс (session_id, date, hour) не даёт создать один и тот же
  // слот дважды, а UNIQUE + условный UPDATE в роуте закрывают гонку, когда
  // два студента жмут «Забронировать» одновременно.
  if (schemaVersion < 19) {
    try {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS call_sessions (
          id       INTEGER PRIMARY KEY AUTOINCREMENT,
          month    INTEGER NOT NULL,
          idx      INTEGER NOT NULL,
          title    TEXT    NOT NULL DEFAULT '',
          is_open  INTEGER NOT NULL DEFAULT 0,
          UNIQUE(month, idx)
        )
      `).run()

      db.prepare(`
        CREATE TABLE IF NOT EXISTS call_slots (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id INTEGER NOT NULL,
          date       TEXT    NOT NULL,
          hour       INTEGER NOT NULL,
          booked_by  INTEGER,
          booked_at  TEXT,
          UNIQUE(session_id, date, hour),
          FOREIGN KEY (session_id) REFERENCES call_sessions(id) ON DELETE CASCADE
        )
      `).run()

      db.prepare('CREATE INDEX IF NOT EXISTS idx_call_slots_session ON call_slots(session_id)').run()
      db.prepare('CREATE INDEX IF NOT EXISTS idx_call_slots_booked ON call_slots(booked_by)').run()

      // 12 наборов создаём сразу — админу остаётся только открыть нужный
      // и проставить дни со слотами. INSERT OR IGNORE защищает от повтора.
      const MONTHS = { 9: 'Сентябрь', 10: 'Октябрь', 11: 'Ноябрь' }
      const insert = db.prepare(
        'INSERT OR IGNORE INTO call_sessions (month, idx, title, is_open) VALUES (?, ?, ?, 0)'
      )
      for (const month of [9, 10, 11]) {
        for (let idx = 1; idx <= 4; idx++) {
          insert.run(month, idx, `${MONTHS[month]} — созвон ${idx}`)
        }
      }

      db.pragma('user_version = 19')
      const total = db.prepare('SELECT COUNT(*) AS c FROM call_sessions').get().c
      console.log(`✅ Migration 19 completed: added call_sessions (${total} наборов) and call_slots`)
    } catch (err) {
      console.error('❌ Migration 19 failed:', err.message)
    }
  }

  // Migration 20: сдача домашних заданий осеннего лагеря.
  // Одна строка — одна задача одного студента. Пустые решения физически не
  // храним: отсутствие строки означает «не сдано», строка появляется при
  // первом сохранении. Так вместо ~29 000 пустых строк (152 студента на 190
  // задач) в базе лежит только то, что реально написали.
  // Уникальный индекс не даёт задвоить решение одной задачи.
  if (schemaVersion < 20) {
    try {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS homework_submissions (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id      INTEGER NOT NULL,
          week         INTEGER NOT NULL,
          level        INTEGER,
          chapter_id   TEXT    NOT NULL,
          hw_number    INTEGER NOT NULL,
          task_index   INTEGER NOT NULL,
          solution     TEXT    NOT NULL DEFAULT '',
          status       TEXT    NOT NULL DEFAULT 'submitted',
          comment      TEXT,
          submitted_at TEXT,
          reviewed_at  TEXT,
          UNIQUE(user_id, week, chapter_id, task_index),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `).run()

      db.prepare('CREATE INDEX IF NOT EXISTS idx_hw_user ON homework_submissions(user_id)').run()
      db.prepare('CREATE INDEX IF NOT EXISTS idx_hw_status ON homework_submissions(status)').run()

      db.pragma('user_version = 20')
      console.log('✅ Migration 20 completed: added homework_submissions')
    } catch (err) {
      console.error('❌ Migration 20 failed:', err.message)
    }
  }

  // Migration 21: условие задачи рядом с решением.
  // Тексты заданий лежат во фронтенде, админка их не видит — поэтому условие
  // сохраняется вместе с решением. Побочная польза: проверяющий видит ровно
  // ту формулировку, на которую отвечал студент, даже если её потом правили.
  if (schemaVersion < 21) {
    try {
      const exists = db.prepare('PRAGMA table_info(homework_submissions)').all().some(c => c.name === 'task_text')
      if (!exists) {
        db.prepare("ALTER TABLE homework_submissions ADD COLUMN task_text TEXT NOT NULL DEFAULT ''").run()
      }
      db.pragma('user_version = 21')
      console.log('✅ Migration 21 completed: added homework_submissions.task_text')
    } catch (err) {
      console.error('❌ Migration 21 failed:', err.message)
    }
  }

  // Migration 22: ссылка в уведомлении.
  // Раньше уведомление умело вести только на пост или в переписку. Проверка
  // домашки ведёт на страницу задачи, поэтому адрес хранится прямо в строке.
  if (schemaVersion < 22) {
    try {
      const exists = db.prepare('PRAGMA table_info(notifications)').all().some(c => c.name === 'link')
      if (!exists) db.prepare('ALTER TABLE notifications ADD COLUMN link TEXT').run()
      db.pragma('user_version = 22')
      console.log('✅ Migration 22 completed: added notifications.link')
    } catch (err) {
      console.error('❌ Migration 22 failed:', err.message)
    }
  }

  // Migration 23: условия для работ, сданных до миграции 21.
  // Эти строки пришли, когда фронтенд ещё не отправлял условие, и в админке
  // вместо задания была заглушка. Берём тексты из снимка и проставляем.
  // Идемпотентно: трогаем только строки с пустым task_text.
  if (schemaVersion < 23) {
    try {
      const conditions = require('./data/homework-conditions.json')
      const rows = db.prepare("SELECT id, week, level, chapter_id, task_index FROM homework_submissions WHERE task_text = ''").all()
      const update = db.prepare('UPDATE homework_submissions SET task_text = ? WHERE id = ?')

      let filled = 0
      const apply = db.transaction(() => {
        for (const row of rows) {
          // На первом уровне второй недели задания в тетради — у них свой набор
          const paperKey = `2p:${row.chapter_id}:${row.task_index}`
          const key = (row.week === 2 && row.level === 1 && conditions.tasks[paperKey])
            ? paperKey
            : `${row.week}:${row.chapter_id}:${row.task_index}`

          const text = conditions.tasks[key]
          if (text) { update.run(text, row.id); filled++ }
        }
      })
      apply()

      db.pragma('user_version = 23')
      console.log(`✅ Migration 23 completed: filled task_text for ${filled} of ${rows.length} older submissions`)
    } catch (err) {
      console.error('❌ Migration 23 failed:', err.message)
    }
  }

  // Migration 24: журнал проверок домашних заданий.
  // В homework_submissions лежит только текущий статус и время последней
  // проверки — по ним нельзя сказать, сколько работ проверили в конкретный
  // день: повторная проверка затирает предыдущую. Поэтому каждое решение
  // проверяющего дополнительно пишется отдельной строкой сюда.
  // Существующие проверки переносим как есть: по одной записи на работу.
  // История до этой миграции схлопнута — повторные проверки в ней не видны.
  if (schemaVersion < 24) {
    try {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS homework_reviews (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          submission_id INTEGER NOT NULL,
          user_id       INTEGER NOT NULL,
          reviewer      TEXT,
          status        TEXT    NOT NULL,
          reviewed_at   TEXT    NOT NULL,
          FOREIGN KEY (submission_id) REFERENCES homework_submissions(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id)       REFERENCES users(id) ON DELETE CASCADE
        )
      `).run()

      db.prepare('CREATE INDEX IF NOT EXISTS idx_hw_reviews_date ON homework_reviews(reviewed_at)').run()
      db.prepare('CREATE INDEX IF NOT EXISTS idx_hw_reviews_user ON homework_reviews(user_id)').run()

      const already = db.prepare('SELECT COUNT(*) AS c FROM homework_reviews').get().c
      let moved = 0
      if (already === 0) {
        const info = db.prepare(`
          INSERT INTO homework_reviews (submission_id, user_id, reviewer, status, reviewed_at)
          SELECT id, user_id, NULL, status, reviewed_at
            FROM homework_submissions
           WHERE reviewed_at IS NOT NULL AND status IN ('approved', 'rework')
        `).run()
        moved = info.changes
      }

      db.pragma('user_version = 24')
      console.log(`✅ Migration 24 completed: added homework_reviews (перенесено проверок: ${moved})`)
    } catch (err) {
      console.error('❌ Migration 24 failed:', err.message)
    }
  }

  // Migration 25: вид решения — текст или код на Python.
  // Нужен, чтобы при повторном открытии задачи решение вернулось в тот же
  // редактор, в котором его писали. Все прежние решения считаются текстом.
  if (schemaVersion < 25) {
    try {
      const exists = db.prepare('PRAGMA table_info(homework_submissions)').all().some(c => c.name === 'solution_kind')
      if (!exists) {
        db.prepare("ALTER TABLE homework_submissions ADD COLUMN solution_kind TEXT NOT NULL DEFAULT 'text'").run()
      }
      db.pragma('user_version = 25')
      console.log('✅ Migration 25 completed: added homework_submissions.solution_kind')
    } catch (err) {
      console.error('❌ Migration 25 failed:', err.message)
    }
  }

  // Migration 26: аналитика поведения на платформе.
  // analytics_events — отдельные события (визит, просмотр раздела, запуск кода
  // и т.п.); day — московская дата, по ней группируются графики.
  // analytics_time — активное время: сколько секунд человек провёл в разделе
  // за день. Время приходит пачками раз в полминуты, поэтому хранится не
  // строкой на каждый замер, а суммой — иначе таблица росла бы в десятки раз.
  // Только новые таблицы: существующие данные не трогаются.
  if (schemaVersion < 26) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS analytics_events (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id    INTEGER NOT NULL,
          session_id TEXT,
          name       TEXT NOT NULL,
          page       TEXT,
          path       TEXT,
          props      TEXT,
          day        TEXT NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_an_events_day      ON analytics_events(day);
        CREATE INDEX IF NOT EXISTS idx_an_events_user_day ON analytics_events(user_id, day);
        CREATE INDEX IF NOT EXISTS idx_an_events_name_day ON analytics_events(name, day);

        CREATE TABLE IF NOT EXISTS analytics_time (
          user_id INTEGER NOT NULL,
          day     TEXT    NOT NULL,
          page    TEXT    NOT NULL,
          seconds INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (user_id, day, page),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_an_time_day ON analytics_time(day);
      `)
      db.pragma('user_version = 26')
      console.log('✅ Migration 26 completed: added analytics_events and analytics_time')
    } catch (err) {
      console.error('❌ Migration 26 failed:', err.message)
    }
  }

  // Migration 27: задачи для админов.
  // Админы живут в .env, а не в таблице users, поэтому исполнитель и автор
  // хранятся логином. Статусы: todo → in_progress → done → approved;
  // последний ставит только главный админ.
  if (schemaVersion < 27) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS admin_tasks (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          title       TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          deadline    TEXT,
          status      TEXT NOT NULL DEFAULT 'todo',
          assignee    TEXT NOT NULL,
          created_by  TEXT NOT NULL,
          created_at  TEXT NOT NULL,
          updated_at  TEXT NOT NULL,
          done_at     TEXT,
          approved_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_admin_tasks_assignee ON admin_tasks(assignee, status);
      `)
      db.pragma('user_version = 27')
      console.log('✅ Migration 27 completed: added admin_tasks')
    } catch (err) {
      console.error('❌ Migration 27 failed:', err.message)
    }
  }

  // Migration 28: прогресс SQL-тренажёра — какие задачи решил каждый.
  // Строка появляется, когда проверка засчитала ответ; повторное решение
  // ничего не меняет.
  if (schemaVersion < 28) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS sql_trainer_solved (
          user_id   INTEGER NOT NULL,
          task_id   TEXT    NOT NULL,
          solved_at TEXT    NOT NULL,
          PRIMARY KEY (user_id, task_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `)
      db.pragma('user_version = 28')
      console.log('✅ Migration 28 completed: added sql_trainer_solved')
    } catch (err) {
      console.error('❌ Migration 28 failed:', err.message)
    }
  }

  // Migration 29: направление индивидуальной программы осеннего лагеря
  // (product / system / business). NULL — программа ещё готовится.
  // Сразу проставляем направления первым участникам.
  if (schemaVersion < 29) {
    try {
      const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name)
      if (!cols.includes('autumn_direction')) db.exec('ALTER TABLE users ADD COLUMN autumn_direction TEXT')
      const set = db.prepare('UPDATE users SET autumn_direction = ? WHERE nickname = ? COLLATE NOCASE')
      const initial = [
        ['aeaelita', 'product'],
        ['JulShit', 'system'],
        ['seeraafiimaa', 'system'],
        ['Kiiiiuuuuii', 'business'],
      ]
      let assigned = 0
      for (const [nickname, direction] of initial) assigned += set.run(direction, nickname).changes
      db.pragma('user_version = 29')
      console.log(`✅ Migration 29 completed: added users.autumn_direction (assigned ${assigned} of ${initial.length})`)
    } catch (err) {
      console.error('❌ Migration 29 failed:', err.message)
    }
  }

  // Migration 30: ещё один участник программы по продуктовой аналитике
  if (schemaVersion < 30) {
    try {
      const set = db.prepare('UPDATE users SET autumn_direction = ? WHERE nickname = ? COLLATE NOCASE')
      let assigned = 0
      for (const nickname of ['Cheroketo', 'aeaelita']) assigned += set.run('product', nickname).changes
      db.pragma('user_version = 30')
      console.log(`✅ Migration 30 completed: product analytics direction for ${assigned} of 2 users`)
    } catch (err) {
      console.error('❌ Migration 30 failed:', err.message)
    }
  }

  if (schemaVersion < 31) {
    try {
      const set = db.prepare('UPDATE users SET autumn_direction = ? WHERE nickname = ? COLLATE NOCASE')
      let assigned = 0
      for (const nickname of ['pomakhrova', 'linusya_vl', 'Tyda7Syda']) assigned += set.run('security', nickname).changes
      db.pragma('user_version = 31')
      console.log(`✅ Migration 31 completed: information security direction for ${assigned} of 3 users`)
    } catch (err) {
      console.error('❌ Migration 31 failed:', err.message)
    }
  }

  if (schemaVersion < 32) {
    try {
      const set = db.prepare('UPDATE users SET autumn_direction = ? WHERE nickname = ? COLLATE NOCASE')
      const nicknames = ['muhokot', 'Kim_Alexaander', 'sanzharS_2', 'avemariaavemariaa', 'Baiszzz', 'abozhkoo', 'ibraabs',
        'Uamkill22', 'mkkz7', 'vadimkuznetsov_11', 'AlievLN', 'dndndnglq', 'MrDavidoska', 'ZayaArtemovich']
      let assigned = 0
      for (const nickname of nicknames) assigned += set.run('backend', nickname).changes
      db.pragma('user_version = 32')
      console.log(`✅ Migration 32 completed: backend direction for ${assigned} of ${nicknames.length} users`)
    } catch (err) {
      console.error('❌ Migration 32 failed:', err.message)
    }
  }

  if (schemaVersion < 33) {
    try {
      const set = db.prepare('UPDATE users SET autumn_direction = ? WHERE nickname = ? COLLATE NOCASE')
      const nicknames = ['Budman5', 'Alyalua', 'slavaivn', 'mavikulov', 'Ti_mo_sha_0', 'p_alexandr', 'a_duisembayev', 'baZZZilek',
        'pavjokem', 'nod9xp0', 'der_viggen', 'dan_miko', 'vbs0861', 'p4vmil', 'aixristina', 'anbulaeva', 'Science369', 'pachpol',
        'bugevugge', 'Ali_jsf', 'scaili13', 'Kapir_field', 'annplv']
      let assigned = 0
      for (const nickname of nicknames) assigned += set.run('ml', nickname).changes
      db.pragma('user_version = 33')
      console.log(`✅ Migration 33 completed: machine learning direction for ${assigned} of ${nicknames.length} users`)
    } catch (err) {
      console.error('❌ Migration 33 failed:', err.message)
    }
  }

  // Migration 34: домашние задания второго месяца — задания к главам
  // индивидуальных программ. Одна строка — одна работа студента по главе:
  // ответы лежат единым JSON-массивом [{ id, question, answer }], вопрос
  // сохраняется рядом с ответом, как условие в homework_submissions.
  if (schemaVersion < 34) {
    try {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS program_homework (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id      INTEGER NOT NULL,
          direction    TEXT    NOT NULL,
          chapter      INTEGER NOT NULL,
          variant      TEXT,
          answers      TEXT    NOT NULL DEFAULT '[]',
          status       TEXT    NOT NULL DEFAULT 'submitted',
          comment      TEXT,
          reviewer     TEXT,
          submitted_at TEXT,
          reviewed_at  TEXT,
          UNIQUE(user_id, direction, chapter),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `).run()
      db.prepare('CREATE INDEX IF NOT EXISTS idx_prg_hw_status ON program_homework(status)').run()
      db.pragma('user_version = 34')
      console.log('✅ Migration 34 completed: added program_homework')
    } catch (err) {
      console.error('❌ Migration 34 failed:', err.message)
    }
  }

  // Migration 35: вакансии для участников лагеря. Категория — ключ из
  // VACANCY_CATEGORIES в routes/vacancies.js. Три тестовые вакансии, чтобы
  // посмотреть визуал, — их можно удалить в админке.
  if (schemaVersion < 35) {
    try {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS vacancies (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          title       TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          category    TEXT NOT NULL DEFAULT 'other',
          contact     TEXT NOT NULL DEFAULT '',
          created_at  TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
        )
      `).run()
      if (db.prepare('SELECT COUNT(*) AS n FROM vacancies').get().n === 0) {
        const add = db.prepare('INSERT INTO vacancies (title, description, category, contact) VALUES (?, ?, ?, ?)')
        add.run('Стажёр Python-разработчик (тест)',
          'Тестовая вакансия для проверки внешнего вида.\n\nКоманда платёжного сервиса ищет стажёра на backend. Задачи: доработка REST API на FastAPI, интеграции с внешними сервисами, покрытие кода тестами, работа с PostgreSQL и Redis.\n\nЖдём: уверенный Python, основы SQL и HTTP, умение работать с Git. Будет плюсом: опыт с Docker и асинхронным кодом.\n\nУсловия: 20–40 часов в неделю, гибрид в Москве или удалёнка, наставник и код-ревью каждой задачи.',
          'backend', '@x_tap')
        add.run('Junior-аналитик данных (тест)',
          'Тестовая вакансия для проверки внешнего вида.\n\nАналитика маркетплейса: метрики продукта, A/B-тесты, отчёты для команд категорий. SQL каждый день, Python для исследований, дашборды в Superset.\n\nЖдём: SQL с оконными функциями, базовую статистику, аккуратность в расчётах и умение объяснять выводы простым языком.',
          'analytics', 'https://t.me/x_tap')
        add.run('Стажёр ML-инженер (тест)',
          'Тестовая вакансия для проверки внешнего вида.\n\nКоманда рекомендаций: обучение и оценка моделей ранжирования, подготовка признаков, эксперименты. Стек: Python, pandas, CatBoost, PyTorch.',
          'ml', 'hr@example.ru')
      }
      db.pragma('user_version = 35')
      console.log('✅ Migration 35 completed: added vacancies')
    } catch (err) {
      console.error('❌ Migration 35 failed:', err.message)
    }
  }

  // Migration 36: анкеты раздела «Знакомства». Анкета есть у каждого пользователя
  // неявно: пока строки нет, она пустая и скрыта. is_visible = 1 — анкета показана всем.
  if (schemaVersion < 36) {
    try {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS dating_profiles (
          user_id      INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          name         TEXT NOT NULL DEFAULT '',
          about        TEXT NOT NULL DEFAULT '',
          contact      TEXT NOT NULL DEFAULT '',
          photo_url    TEXT NOT NULL DEFAULT '',
          is_visible   INTEGER NOT NULL DEFAULT 0,
          published_at TEXT,
          updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
        )
      `).run()
      db.pragma('user_version = 36')
      console.log('✅ Migration 36 completed: added dating_profiles')
    } catch (err) {
      console.error('❌ Migration 36 failed:', err.message)
    }
  }

  // Migration 37: купленные мини-курсы пользователя — JSON-массив слагов
  // ('python', 'math-ml', 'algorithms'). Только ADD COLUMN: остальные поля
  // users не трогаем. По умолчанию '[]' — платные уроки никому не открыты.
  if (schemaVersion < 37) {
    try {
      const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name)
      if (!cols.includes('courses')) db.exec("ALTER TABLE users ADD COLUMN courses TEXT NOT NULL DEFAULT '[]'")
      db.pragma('user_version = 37')
      console.log('✅ Migration 37 completed: added users.courses')
    } catch (err) {
      console.error('❌ Migration 37 failed:', err.message)
    }
  }

  // Migration 38: прогресс по задачам мини-курсов — какие задачи решены и
  // каким решением (ответ или код). Новая таблица, users не меняется.
  if (schemaVersion < 38) {
    try {
      db.prepare(`
        CREATE TABLE IF NOT EXISTS course_progress (
          user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          course    TEXT NOT NULL,
          task_id   TEXT NOT NULL,
          answer    TEXT,
          solved_at TEXT NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (user_id, course, task_id)
        )
      `).run()
      db.pragma('user_version = 38')
      console.log('✅ Migration 38 completed: added course_progress')
    } catch (err) {
      console.error('❌ Migration 38 failed:', err.message)
    }
  }

  // Migration 39: у вакансии несколько категорий — JSON-массив ключей в vacancies.categories.
  // Столбец category остаётся (первая категория) для совместимости со старым кодом.
  if (schemaVersion < 39) {
    try {
      const cols = db.prepare('PRAGMA table_info(vacancies)').all().map(c => c.name)
      if (!cols.includes('categories')) db.exec("ALTER TABLE vacancies ADD COLUMN categories TEXT NOT NULL DEFAULT ''")
      const rows = db.prepare("SELECT id, category FROM vacancies WHERE categories = ''").all()
      const set = db.prepare('UPDATE vacancies SET categories = ? WHERE id = ?')
      for (const r of rows) set.run(JSON.stringify([r.category || 'other']), r.id)
      db.pragma('user_version = 39')
      console.log('✅ Migration 39 completed: added vacancies.categories')
    } catch (err) {
      console.error('❌ Migration 39 failed:', err.message)
    }
  }

  // Migration 40: компания у вакансии. По умолчанию 'Unknown'. Уже существующим вакансиям
  // проставляем inDrive, а трём первым (Data Scientist (BI & Analytics), Machine Learning
  // Engineer, Middle/Senior Data Analyst) — Easybrain. Только ADD COLUMN, остальное не меняется.
  if (schemaVersion < 40) {
    try {
      const cols = db.prepare('PRAGMA table_info(vacancies)').all().map(c => c.name)
      if (!cols.includes('company')) {
        db.exec("ALTER TABLE vacancies ADD COLUMN company TEXT NOT NULL DEFAULT 'Unknown'")
        db.exec("UPDATE vacancies SET company = 'inDrive'")
        const easybrain = ['Data Scientist (BI & Analytics)', 'Machine Learning Engineer', 'Middle/Senior Data Analyst']
        const mark = db.prepare("UPDATE vacancies SET company = 'Easybrain' WHERE LOWER(title) LIKE ?")
        let n = 0
        for (const t of easybrain) n += mark.run(`%${t.toLowerCase()}%`).changes
        console.log(`   company: inDrive для всех, Easybrain для ${n} вакансий`)
      }
      db.pragma('user_version = 40')
      console.log('✅ Migration 40 completed: added vacancies.company')
    } catch (err) {
      console.error('❌ Migration 40 failed:', err.message)
    }
  }

  // Migration 41: 20 компаний для направления «Кибербезопасность» — карьерные страницы
  // вместо конкретных вакансий: в описании — коротко о компании и какие есть варианты.
  // Вставляем в обратном порядке, чтобы в выдаче (свежие сверху) первой шла Selectel.
  // Повторно не добавляем: компания с той же ссылкой уже есть — пропускаем.
  if (schemaVersion < 41) {
    try {
      const list = [
        ['Selectel', 'Вакансии и стажировки', 'https://selectel.ru/careers/',
          'Один из крупнейших российских провайдеров облачной инфраструктуры и дата-центров: выделенные серверы, облако, хранилища, сеть.\n\nДля безопасников — защита собственной инфраструктуры и облака, SOC, сетевая безопасность, аттестация по требованиям ФСТЭК и 152-ФЗ для клиентов.\n\nВарианты: вакансии на карьерном сайте (полный список — selectel.ru/careers/all/), оплачиваемая стажировка для студентов (набор обычно весной), стипендия Career Wave.'],
        ['Mars', 'Вакансии и стажировки', 'https://hh.ru/employer/205',
          'Международная компания — производитель кондитерских изделий, кормов для животных и продуктов питания (M&M\'s, Snickers, Pedigree, Whiskas), в России с 1991 года.\n\nДля безопасников — корпоративная информационная безопасность: защита офисов и заводов, управление доступами, контроль соответствия глобальным стандартам компании.\n\nВарианты: вакансии в России на hh.ru, программы early talent и стажировки для студентов на careers.mars.com.'],
        ['JTI', 'Вакансии и стажировки', 'https://hh.ru/employer/162',
          'Japan Tobacco International — международная табачная компания, одна из крупнейших иностранных компаний в России со своим производством и большим ИТ-подразделением.\n\nДля безопасников — корпоративная ИБ, защита данных и инфраструктуры, работа с международной командой.\n\nВарианты: вакансии в России на hh.ru, студенческие программы IN (стажировка), Make It Bright и Insight; общий карьерный раздел — jti.com/careers.'],
        ['MWS (МТС Web Services)', 'Вакансии и стажировки', 'https://job.mts.ru',
          'Облачное направление МТС (бывший МТС Cloud): облачная инфраструктура, ИИ-сервисы и цифровые продукты для бизнеса.\n\nДля безопасников — облачная безопасность, защита платформы и клиентов, SOC, AppSec.\n\nВарианты: вакансии всей экосистемы МТС на job.mts.ru, стажировки «МТС Старт» — job.mts.ru/programs/start. Как попасть на стажировку в MWS — статья на Хабре: habr.com/ru/articles/939242.'],
        ['МТС Банк', 'Вакансии и стажировки', 'https://job.mts.ru',
          'Банк экосистемы МТС: карты, кредиты, вклады и платежи для частных клиентов и бизнеса.\n\nДля безопасников — банковская ИБ: антифрод, защита платёжных систем, соответствие требованиям ЦБ, SOC.\n\nВарианты: вакансии и стажировки «МТС Старт» на job.mts.ru; вакансии банка также на hh.ru — hh.ru/employer/4496.'],
        ['Т-Банк', 'Вакансии и стажировки', 'https://www.tbank.ru/career/',
          'Крупнейший онлайн-банк России и большая технологическая компания с сильной инженерной культурой.\n\nДля безопасников — AppSec, защита инфраструктуры, антифрод, SOC, пентест, безопасность мобильных приложений.\n\nВарианты: вакансии на карьерном сайте; отдельная стажировка по информационной безопасности с обучением — education.tbank.ru/start/information_security/.'],
        ['Яндекс', 'Вакансии и стажировки', 'https://yandex.ru/jobs/vacancies',
          'Крупнейшая технологическая компания России: поиск, облако, такси, маркет, финтех и десятки других сервисов.\n\nДля безопасников — Security Engineering, облачная безопасность (Yandex Cloud), compliance, защита персональных данных и приватность.\n\nВарианты: вакансии на yandex.ru/jobs; все стажировки — yandex.ru/yaintern/internship; по ИБ — yandex.ru/yaintern/security, /cloud_security, /compliance и /privacy (часть наборов может быть закрыта до следующего потока).'],
        ['Авито', 'Вакансии и стажировки', 'https://career.avito.com',
          'Крупнейший сервис объявлений в России и одна из самых нагруженных платформ рунета.\n\nДля безопасников — AppSec, защита инфраструктуры, антифрод и борьба с мошенничеством на площадке, безопасность данных пользователей.\n\nВарианты: вакансии на career.avito.com, стажировки для студентов и выпускников — start.avito.ru.'],
        ['YADRO', 'Вакансии и стажировки', 'https://career.habr.com/companies/yadro',
          'Российский разработчик и производитель серверов, систем хранения данных, телеком-оборудования и микроэлектроники.\n\nДля безопасников — безопасность встроенного ПО и аппаратных платформ, безопасная разработка, исследование уязвимостей.\n\nВарианты: вакансии в профиле компании на Хабр Карьере, летняя стажировка «Импульс» и долгосрочные стажировки — в разделе карьеры на yadro.com.'],
        ['VK', 'Вакансии и стажировки', 'https://team.vk.company/vacancy/',
          'Технологическая компания: ВКонтакте, Одноклассники, VK Видео, почта, облако VK Cloud, сервисы для бизнеса.\n\nДля безопасников — продуктовая безопасность, bug bounty, защита инфраструктуры и облака, SOC.\n\nВарианты: вакансии на team.vk.company; стажировки — vk.cc/intern; программу «мидспринт» ищи на карьерном сайте.'],
        ['BI.ZONE', 'Вакансии', 'https://hh.ru/employer/2367681',
          'Одна из ведущих российских компаний по кибербезопасности: мониторинг и реагирование на инциденты (SOC), пентест, threat intelligence, собственные продукты защиты. Организатор конференции OFFZONE.\n\nДля безопасников — профильная компания: SOC-аналитик, пентестер, специалист по реагированию, разработчик средств защиты.\n\nВарианты: около 20–30 открытых вакансий на hh.ru; отдельной стажировки нет, но компания проводит One Day Offer на OFFZONE.'],
        ['TS Solution', 'Вакансии и стажировки', 'https://hh.ru/employer/4522726',
          'Российский интегратор в области информационной безопасности: внедрение и сопровождение средств защиты (межсетевые экраны, SIEM, DLP) у корпоративных клиентов.\n\nДля безопасников — инженер по внедрению средств защиты, сетевая безопасность, техническая поддержка ИБ-решений.\n\nВарианты: вакансии на hh.ru и Хабр Карьере (career.habr.com/companies/tssolution), стажировка — tssolution.ru/stazhirovka.'],
        ['Ozon', 'Вакансии и стажировки', 'https://job.ozon.ru',
          'Один из крупнейших маркетплейсов России со своей логистикой, финтехом (Ozon Банк) и большой инженерной командой.\n\nДля безопасников — AppSec, защита инфраструктуры, антифрод, безопасность платёжных сервисов, SOC.\n\nВарианты: вакансии на job.ozon.ru, стажировки — job.ozon.ru/internships/.'],
        ['Positive Technologies', 'Вакансии и стажировки', 'https://career.habr.com/companies/ptsecurity',
          'Один из лидеров российского рынка кибербезопасности: продукты MaxPatrol, PT NAD, PT Application Firewall, исследования уязвимостей, экспертный центр PT ESC. Организатор Positive Hack Days.\n\nДля безопасников — профильная компания: пентест, анализ защищённости, исследование уязвимостей, разработка средств защиты, SOC.\n\nВарианты: вакансии на Хабр Карьере; стажировки с обучением — pt-start.ptsecurity.com (набор обычно летом).'],
        ['Лаборатория Касперского', 'Вакансии и стажировки', 'https://careers.kaspersky.ru/vacancies',
          'Международная компания по кибербезопасности: антивирусы, защита корпоративной инфраструктуры, промышленных систем и собственная операционная система KasperskyOS.\n\nДля безопасников — профильная компания: вирусный аналитик, исследователь угроз, SOC, разработка средств защиты, тестирование.\n\nВарианты: вакансии на careers.kaspersky.ru; стажировка SafeBoard — safeboard.kaspersky.ru.'],
        ['Альфа-Банк', 'Вакансии и стажировки', 'https://job.alfabank.ru',
          'Крупнейший частный банк России с большим ИТ-подразделением.\n\nДля безопасников — банковская ИБ: антифрод, SOC, AppSec, защита инфраструктуры, соответствие требованиям ЦБ.\n\nВарианты: вакансии на job.alfabank.ru; студенческие программы и стажировки — alfabank.ru/alfastudents/ichoosealfa/.'],
        ['Газпромбанк', 'Вакансии и стажировки', 'https://career.habr.com/companies/gazprombank/vacancies',
          'Один из крупнейших банков России, входит в периметр группы Газпром (у дочерних компаний группы — свои карьерные сайты, общий сайт группы — gazprom.com).\n\nДля безопасников — банковская ИБ, SOC, AppSec, защита инфраструктуры, соответствие требованиям регулятора.\n\nВарианты: вакансии на Хабр Карьере; стажировка GPB.Level Up с отдельным потоком по ИБ — gpb.fut.ru/levelup/.'],
        ['СТЦ (Специальный технологический центр)', 'Вакансии', 'https://hh.ru/employer/2519536',
          'Санкт-Петербургская компания, разрабатывающая средства связи, радиоэлектронику и беспилотные системы, включая защищённые решения.\n\nДля безопасников — защищённые системы связи, безопасность встроенного ПО, разработка с требованиями к защите информации.\n\nВарианты: вакансии на hh.ru и Хабр Карьере (career.habr.com/companies/stc-spb); отдельной страницы стажировок нет.'],
        ['Интер РАО', 'Вакансии', 'https://hh.ru/employer/7675',
          'Энергетический холдинг: генерация, сбыт и экспорт электроэнергии; объекты относятся к критической информационной инфраструктуре.\n\nДля безопасников — безопасность КИИ и промышленных систем управления (АСУ ТП), соответствие 187-ФЗ, корпоративная ИБ.\n\nВарианты: вакансии на hh.ru; отдельной страницы стажировок нет.'],
        ['Сигма', 'Вакансии', 'https://career.habr.com/companies/sigma-it',
          'ИТ-компания группы Интер РАО: разработка и внедрение систем для энергетики и ЖКХ — биллинг, учёт энергоресурсов, цифровые сервисы для клиентов.\n\nДля безопасников — безопасная разработка, защита инфраструктуры и данных клиентов, ИБ в энергетике.\n\nВарианты: вакансии в профиле компании на Хабр Карьере и на сайте sigma-it.ru; отдельной страницы стажировок нет.'],
      ]
      const exists = db.prepare('SELECT 1 FROM vacancies WHERE company = ? AND contact = ?')
      const add = db.prepare("INSERT INTO vacancies (title, description, category, categories, contact, company) VALUES (?, ?, 'security', '[\"security\"]', ?, ?)")
      let n = 0
      for (const [company, title, contact, description] of [...list].reverse()) {
        if (exists.get(company, contact)) continue
        add.run(title, description, contact, company)
        n += 1
      }
      db.pragma('user_version = 41')
      console.log(`✅ Migration 41 completed: added ${n} security vacancies`)
    } catch (err) {
      console.error('❌ Migration 41 failed:', err.message)
    }
  }

  // Migration 42: конкретные вакансии с карьерных сайтов (Cloud.ru, IBS, Navio, Selecty, МТС и др.),
  // данные — в data/vacancies-2026-11.js. Описание собирается из задач, требований и условий.
  // Вставляем в обратном порядке, чтобы в выдаче первой шла первая из списка.
  // Вакансию с той же ссылкой повторно не добавляем.
  function addVacancies(list) {
    const exists = db.prepare('SELECT 1 FROM vacancies WHERE contact = ?')
    const add = db.prepare('INSERT INTO vacancies (title, description, category, categories, contact, company) VALUES (?, ?, ?, ?, ?, ?)')
    let n = 0
    db.transaction(() => {
      for (const [company, title, cats, url, tasks, reqs, cond] of [...list].reverse()) {
        if (exists.get(url)) continue
        const description = `Задачи: ${tasks}.\n\nТребования: ${reqs}.\n\nУсловия: ${cond}.`
        add.run(title, description, cats[0], JSON.stringify(cats), url, company)
        n += 1
      }
    })()
    return n
  }

  if (schemaVersion < 42) {
    try {
      const n = addVacancies(require('./data/vacancies-2026-11.js'))
      db.pragma('user_version = 42')
      console.log(`✅ Migration 42 completed: added ${n} vacancies`)
    } catch (err) {
      console.error('❌ Migration 42 failed:', err.message)
    }
  }

  // Migration 43: вторая подборка (ИнфоТеКС, Контур, КОРУС, Моё дело, МТС Банк, AIRI) —
  // data/vacancies-2026-11b.js. Добавляется после 42, поэтому в выдаче идёт выше неё.
  if (schemaVersion < 43) {
    try {
      const n = addVacancies(require('./data/vacancies-2026-11b.js'))
      db.pragma('user_version = 43')
      console.log(`✅ Migration 43 completed: added ${n} vacancies`)
    } catch (err) {
      console.error('❌ Migration 43 failed:', err.message)
    }
  }

  // Migration 44: отдел продаж в админке — лиды CRM и встречи календаря.
  // Люди хранятся ключами (khanil, denis, sasha, emil), время встреч — ISO в UTC.
  if (schemaVersion < 44) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS sales_leads (
          id               INTEGER PRIMARY KEY AUTOINCREMENT,
          contact          TEXT    NOT NULL,
          description      TEXT    NOT NULL DEFAULT '',
          status           TEXT    NOT NULL DEFAULT 'new',
          created_by       TEXT    NOT NULL,
          closed_by        TEXT,
          payment_format   TEXT,
          discount         INTEGER NOT NULL DEFAULT 0,
          discount_percent REAL    NOT NULL DEFAULT 0,
          amount           INTEGER NOT NULL DEFAULT 0,
          created_at       TEXT    NOT NULL,
          updated_at       TEXT    NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sales_events (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          title        TEXT    NOT NULL,
          description  TEXT    NOT NULL DEFAULT '',
          participants TEXT    NOT NULL DEFAULT '[]',
          starts_at    TEXT    NOT NULL,
          duration     INTEGER NOT NULL DEFAULT 30,
          lead_id      INTEGER,
          created_by   TEXT    NOT NULL,
          created_at   TEXT    NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_sales_events_start ON sales_events(starts_at);
      `)
      db.pragma('user_version = 44')
      console.log('✅ Migration 44 completed: added sales_leads and sales_events')
    } catch (err) {
      console.error('❌ Migration 44 failed:', err.message)
    }
  }

  // Migration 45: журнал смены статусов лидов — по нему статистика отдела продаж
  // считает, сколько лидов и в какой статус перешло за каждый день. У лидов, внесённых
  // до журнала, история неизвестна: записываем их текущий статус датой последней правки.
  if (schemaVersion < 45) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS sales_lead_status_log (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          lead_id    INTEGER NOT NULL,
          status     TEXT    NOT NULL,
          changed_by TEXT,
          changed_at TEXT    NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_sales_status_log_at ON sales_lead_status_log(changed_at);
        INSERT INTO sales_lead_status_log (lead_id, status, changed_by, changed_at)
          SELECT id, status, NULL, CASE WHEN status = 'new' THEN created_at ELSE updated_at END
          FROM sales_leads
          WHERE NOT EXISTS (SELECT 1 FROM sales_lead_status_log);
      `)
      db.pragma('user_version = 45')
      console.log('✅ Migration 45 completed: added sales_lead_status_log')
    } catch (err) {
      console.error('❌ Migration 45 failed:', err.message)
    }
  }

  // Migration 46: реферал лида — контакт того, кто порекомендовал лиду проект.
  // По нему главный админ считает выплаты рефералам.
  if (schemaVersion < 46) {
    try {
      const cols = db.prepare('PRAGMA table_info(sales_leads)').all().map(c => c.name)
      if (!cols.includes('referral')) db.exec("ALTER TABLE sales_leads ADD COLUMN referral TEXT NOT NULL DEFAULT ''")
      db.pragma('user_version = 46')
      console.log('✅ Migration 46 completed: added sales_leads.referral')
    } catch (err) {
      console.error('❌ Migration 46 failed:', err.message)
    }
  }

  // Migration 47: выплата реферальных. Сумма фиксируется на каждом лиде в момент выплаты —
  // если сумму продажи потом поправят, уже выплаченное не изменится.
  if (schemaVersion < 47) {
    try {
      const cols = db.prepare('PRAGMA table_info(sales_leads)').all().map(c => c.name)
      if (!cols.includes('referral_paid_amount')) db.exec('ALTER TABLE sales_leads ADD COLUMN referral_paid_amount INTEGER NOT NULL DEFAULT 0')
      if (!cols.includes('referral_paid_at')) db.exec('ALTER TABLE sales_leads ADD COLUMN referral_paid_at TEXT')
      db.pragma('user_version = 47')
      console.log('✅ Migration 47 completed: added referral payout fields')
    } catch (err) {
      console.error('❌ Migration 47 failed:', err.message)
    }
  }

  // Migration 48: зимний лагерь 2026/27. Участие хранится отдельным флагом — человек может
  // быть студентом и осеннего, и зимнего лагеря сразу. У зимнего своё направление
  // (ml / backend / security) и своя таблица домашних заданий: одна строка — одна работа
  // студента по заданию главы. task_key — «<модуль>:<глава>», ответы лежат JSON-массивом
  // [{ id, question, answer, kind }]; у тестов с автопроверкой (kind = 'auto') — счёт.
  if (schemaVersion < 48) {
    try {
      const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name)
      if (!cols.includes('is_winter_camp_2027')) db.exec('ALTER TABLE users ADD COLUMN is_winter_camp_2027 INTEGER NOT NULL DEFAULT 0')
      if (!cols.includes('winter_direction')) db.exec('ALTER TABLE users ADD COLUMN winter_direction TEXT')
      db.prepare(`
        CREATE TABLE IF NOT EXISTS winter_homework (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id      INTEGER NOT NULL,
          task_key     TEXT    NOT NULL,
          kind         TEXT    NOT NULL DEFAULT 'quiz',
          title        TEXT    NOT NULL DEFAULT '',
          answers      TEXT    NOT NULL DEFAULT '[]',
          score        INTEGER,
          total        INTEGER,
          status       TEXT    NOT NULL DEFAULT 'submitted',
          comment      TEXT,
          reviewer     TEXT,
          submitted_at TEXT,
          reviewed_at  TEXT,
          UNIQUE(user_id, task_key),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `).run()
      db.prepare('CREATE INDEX IF NOT EXISTS idx_winter_hw_status ON winter_homework(status)').run()
      // Первые студенты: аккаунты, которых ещё нет, пропускаются — доступ им выдаётся в админке
      const first = [['khani', 'ml'], ['test_ml', 'ml'], ['test_be', 'backend'], ['test_is', 'security']]
      const grant = db.prepare('UPDATE users SET is_winter_camp_2027 = 1, winter_direction = ? WHERE nickname = ? COLLATE NOCASE')
      const granted = first.filter(([nickname, direction]) => grant.run(direction, nickname).changes > 0).map(([nickname]) => nickname)
      db.pragma('user_version = 48')
      console.log(`✅ Migration 48 completed: winter camp (доступ выдан: ${granted.join(', ') || 'никому — аккаунтов пока нет'})`)
    } catch (err) {
      console.error('❌ Migration 48 failed:', err.message)
    }
  }

  // Migration 49: уведомления отдела продаж — «вам назначен новый лид». person — кому
  // (denis / sasha / emil), count — сколько лидов назначено этим действием, read_at — когда прочитано.
  if (schemaVersion < 49) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS sales_notifications (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          person     TEXT    NOT NULL,
          kind       TEXT    NOT NULL DEFAULT 'lead_assigned',
          count      INTEGER NOT NULL DEFAULT 1,
          created_at TEXT    NOT NULL,
          read_at    TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_sales_notif_person ON sales_notifications(person, read_at);
      `)
      db.pragma('user_version = 49')
      console.log('✅ Migration 49 completed: added sales_notifications')
    } catch (err) {
      console.error('❌ Migration 49 failed:', err.message)
    }
  }

  // Миграция 50: личные созвоны менторов зимнего лагеря со студентами.
  // mentor — логин ментора в админке, direction — его направление на момент записи.
  if (db.pragma('user_version', { simple: true }) < 50) {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS winter_mentor_calls (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          mentor     TEXT    NOT NULL,
          direction  TEXT,
          user_id    INTEGER NOT NULL,
          date       TEXT    NOT NULL,
          time       TEXT    NOT NULL,
          duration   INTEGER NOT NULL DEFAULT 30,
          topic      TEXT    NOT NULL DEFAULT '',
          link       TEXT    NOT NULL DEFAULT '',
          created_at TEXT    NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_winter_calls_user ON winter_mentor_calls(user_id, date);
        CREATE INDEX IF NOT EXISTS idx_winter_calls_mentor ON winter_mentor_calls(mentor, date);
      `)
      db.pragma('user_version = 50')
      console.log('✅ Migration 50 completed: added winter_mentor_calls')
    } catch (err) {
      console.error('❌ Migration 50 failed:', err.message)
    }
  }

  if (db.pragma('user_version', { simple: true }) < 51) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 51) return
      db.exec("ALTER TABLE sales_events ADD COLUMN kind TEXT NOT NULL DEFAULT 'meeting' CHECK (kind IN ('meeting', 'busy'))")
      db.pragma('user_version = 51')
    }).immediate()
  }
  if (db.pragma('user_version', { simple: true }) < 52) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 52) return
      db.exec(`ALTER TABLE users ADD COLUMN entrance_access INTEGER NOT NULL DEFAULT 0;
        UPDATE users SET entrance_access = 1 WHERE nickname = 'khani' COLLATE NOCASE;
        CREATE TABLE entrance_results (
          user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          track TEXT NOT NULL, responses TEXT NOT NULL, submitted_at TEXT DEFAULT CURRENT_TIMESTAMP
        );`)
      db.pragma('user_version = 52')
    }).immediate()
  }
  if (db.pragma('user_version', { simple: true }) < 53) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 53) return
      db.exec(`CREATE TABLE sales_receipts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
        received_at TEXT NOT NULL
      )`)
      db.pragma('user_version = 53')
    }).immediate()
  }
  if (db.pragma('user_version', { simple: true }) < 54) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 54) return
      db.exec("ALTER TABLE sales_receipts ADD COLUMN comment TEXT NOT NULL DEFAULT ''")
      db.pragma('user_version = 54')
    }).immediate()
  }
  // Миграция 55: типы созвонов в winter_mentor_calls (general, group_ml, group_backend, group_security, math, english, personal)
  // и необязательный user_id (NULL для общих и групповых созвонов)
  if (db.pragma('user_version', { simple: true }) < 55) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 55) return
      db.exec(`
        CREATE TABLE winter_mentor_calls_new (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          type       TEXT    NOT NULL DEFAULT 'personal',
          mentor     TEXT    NOT NULL,
          direction  TEXT,
          user_id    INTEGER,
          date       TEXT    NOT NULL,
          time       TEXT    NOT NULL,
          duration   INTEGER NOT NULL DEFAULT 30,
          topic      TEXT    NOT NULL DEFAULT '',
          link       TEXT    NOT NULL DEFAULT '',
          created_at TEXT    NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        INSERT INTO winter_mentor_calls_new (id, type, mentor, direction, user_id, date, time, duration, topic, link, created_at)
        SELECT id, 'personal', mentor, direction, user_id, date, time, duration, topic, link, created_at FROM winter_mentor_calls;
        DROP TABLE winter_mentor_calls;
        ALTER TABLE winter_mentor_calls_new RENAME TO winter_mentor_calls;
        CREATE INDEX IF NOT EXISTS idx_winter_calls_user ON winter_mentor_calls(user_id, date);
        CREATE INDEX IF NOT EXISTS idx_winter_calls_mentor ON winter_mentor_calls(mentor, date);
      `)
      db.pragma('user_version = 55')
      console.log('✅ Migration 55 completed: winter_mentor_calls supports call types')
    }).immediate()
  }
  // Миграция 56: карточка студента зимнего лагеря (Telegram, короткое описание, заметки по взаимодействию)
  if (db.pragma('user_version', { simple: true }) < 56) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 56) return
      const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name)
      if (!cols.includes('winter_telegram')) db.exec("ALTER TABLE users ADD COLUMN winter_telegram TEXT NOT NULL DEFAULT ''")
      if (!cols.includes('winter_summary'))  db.exec("ALTER TABLE users ADD COLUMN winter_summary TEXT NOT NULL DEFAULT ''")
      if (!cols.includes('winter_notes'))    db.exec("ALTER TABLE users ADD COLUMN winter_notes TEXT NOT NULL DEFAULT ''")
      db.pragma('user_version = 56')
      console.log('✅ Migration 56 completed: added winter student roster fields')
    }).immediate()
  }
  // Миграция 57: личный планировщик задач зимнего лагеря (для главного админа)
  if (db.pragma('user_version', { simple: true }) < 57) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 57) return
      db.exec(`
        CREATE TABLE IF NOT EXISTS winter_planner_tasks (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          title       TEXT    NOT NULL,
          description TEXT    NOT NULL DEFAULT '',
          done        INTEGER NOT NULL DEFAULT 0,
          done_at     TEXT,
          created_at  TEXT    NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_winter_planner_done ON winter_planner_tasks(done, created_at DESC);
      `)
      db.pragma('user_version = 57')
      console.log('✅ Migration 57 completed: added winter_planner_tasks')
    }).immediate()
  }
  // Миграция 58: VIP-статус студентов зимы и записи встреч зимнего лагеря
  if (db.pragma('user_version', { simple: true }) < 58) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 58) return
      const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name)
      if (!cols.includes('winter_vip')) db.exec('ALTER TABLE users ADD COLUMN winter_vip INTEGER NOT NULL DEFAULT 0')
      db.exec(`
        CREATE TABLE IF NOT EXISTS winter_recordings (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          title       TEXT    NOT NULL,
          description TEXT    NOT NULL DEFAULT '',
          date        TEXT    NOT NULL DEFAULT '',
          video_url   TEXT    NOT NULL,
          created_at  TEXT    NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_winter_recordings_date ON winter_recordings(date DESC, id DESC);
      `)
      db.pragma('user_version = 58')
      console.log('✅ Migration 58 completed: added winter_vip and winter_recordings')
    }).immediate()
  }
  // Миграция 59: запись созвона 6 декабря (2 части: part1.mp4 и part2.mp4)
  if (db.pragma('user_version', { simple: true }) < 59) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 59) return
      const exists = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%part1.mp4%'").get()
      if (!exists) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Python: вопросы с собеседований',
          'Вторая встреча с разбором вопросов с собеседований',
          '2026-12-06',
          'https://s3.regru.cloud/kirocamp/part1.mp4\nhttps://s3.regru.cloud/kirocamp/part2.mp4',
          new Date().toISOString()
        )
      }
      db.pragma('user_version = 59')
      console.log('✅ Migration 59 completed: seeded Dec 6 Python interview recording (2 parts)')
    }).immediate()
  }
  // Миграция 60: прогресс игроков в Python Arena
  if (db.pragma('user_version', { simple: true }) < 60) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 60) return
      db.exec(`
        CREATE TABLE IF NOT EXISTS python_arena_progress (
          user_id      INTEGER NOT NULL,
          level_id     TEXT    NOT NULL,
          code         TEXT    NOT NULL DEFAULT '',
          completed_at TEXT    NOT NULL,
          PRIMARY KEY (user_id, level_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `)
      db.pragma('user_version = 60')
      console.log('✅ Migration 60 completed: added python_arena_progress')
    }).immediate()
  }
  // Миграция 61: запись созвона 12 декабря (Алгоритмы: суть и реализация, 2 части)
  if (db.pragma('user_version', { simple: true }) < 61) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 61) return
      const exists = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video1692349219.mp4%'").get()
      if (!exists) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Алгоритмы: суть и реализация',
          'Первая встреча с разбором алгоритмов',
          '2026-12-12',
          'https://s3.regru.cloud/kirocamp/video1692349219.mp4\nhttps://s3.regru.cloud/kirocamp/video1628063017.mp4',
          new Date().toISOString()
        )
      }
      db.pragma('user_version = 61')
      console.log('✅ Migration 61 completed: seeded Dec 12 Algorithms recording (2 parts)')
    }).immediate()
  }
  // Миграция 62: запись созвона 14 декабря (Алгоритмы: суть и реализация. Ч2)
  if (db.pragma('user_version', { simple: true }) < 62) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 62) return
      const exists = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video1126159408.mp4%'").get()
      if (!exists) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Алгоритмы: суть и реализация. Ч2',
          'Вторая встреча с разбором алгоритмов',
          '2026-12-14',
          'https://s3.regru.cloud/kirocamp/video1126159408.mp4',
          new Date().toISOString()
        )
      }
      db.pragma('user_version = 62')
      console.log('✅ Migration 62 completed: seeded Dec 14 Algorithms Part 2 recording')
    }).immediate()
  }
  // Миграция 63: записи созвонов 19 и 22 декабря (Структуры данных. Часть 1 и Часть 2)
  if (db.pragma('user_version', { simple: true }) < 63) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 63) return
      const now = new Date().toISOString()
      const exists1 = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video1360439765.mp4%'").get()
      if (!exists1) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Структуры данных. Часть 1',
          'Запись встречи 19 декабря',
          '2026-12-19',
          'https://s3.regru.cloud/kirocamp/video1360439765.mp4',
          now
        )
      }
      const exists2 = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video1358422651.mp4%'").get()
      if (!exists2) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Структуры данных. Часть 2',
          'Запись встречи 22 декабря',
          '2026-12-22',
          'https://s3.regru.cloud/kirocamp/video1358422651.mp4',
          now
        )
      }
      db.pragma('user_version = 63')
      console.log('✅ Migration 63 completed: seeded Dec 19 & Dec 22 Data Structures recordings')
    }).immediate()
  }
  // Миграция 64: запись созвона 27 декабря (Базы данных и SQL. Часть 1) + уточнение даты 21 декабря для Структур данных Ч2
  if (db.pragma('user_version', { simple: true }) < 64) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 64) return
      const now = new Date().toISOString()

      const existsSql = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video2617497917.mp4%'").get()
      if (!existsSql) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Базы данных и SQL. Часть 1',
          'Запись встречи 27 декабря',
          '2026-12-27',
          'https://s3.regru.cloud/kirocamp/video2617497917.mp4',
          now
        )
      }

      const ds1 = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video1360439765.mp4%'").get()
      if (!ds1) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Структуры данных. Часть 1',
          'Запись встречи 19 декабря',
          '2026-12-19',
          'https://s3.regru.cloud/kirocamp/video1360439765.mp4',
          now
        )
      }

      const ds2 = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video1358422651.mp4%'").get()
      if (!ds2) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Структуры данных. Часть 2',
          'Запись встречи 21 декабря',
          '2026-12-21',
          'https://s3.regru.cloud/kirocamp/video1358422651.mp4',
          now
        )
      } else {
        db.prepare("UPDATE winter_recordings SET date = ?, description = ? WHERE id = ?")
          .run('2026-12-21', 'Запись встречи 21 декабря', ds2.id)
      }

      db.pragma('user_version = 64')
      console.log('✅ Migration 64 completed: seeded Dec 27 SQL Part 1 & updated Dec 21 Data Structures Part 2')
    }).immediate()
  }
  // Миграция 65: запись созвона 27 декабря (Структуры данных. Часть 3)
  if (db.pragma('user_version', { simple: true }) < 65) {
    db.transaction(() => {
      if (db.pragma('user_version', { simple: true }) >= 65) return
      const exists = db.prepare("SELECT id FROM winter_recordings WHERE video_url LIKE '%video1638720376.mp4%'").get()
      if (!exists) {
        db.prepare(`
          INSERT INTO winter_recordings (title, description, date, video_url, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(
          'Структуры данных. Часть 3',
          'Запись встречи 27 декабря',
          '2026-12-27',
          'https://s3.regru.cloud/kirocamp/video1638720376.mp4',
          new Date().toISOString()
        )
      }
      db.pragma('user_version = 65')
      console.log('✅ Migration 65 completed: seeded Dec 27 Data Structures Part 3 recording')
    }).immediate()
  }
}

migrate()

module.exports = db
