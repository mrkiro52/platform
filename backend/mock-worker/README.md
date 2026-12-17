# Изолированный сервис оценки Мок-собеседований (Qwen2.5-7B-Instruct)

## Архитектура и изоляция

```
[Browser: Web Speech API / 5-min timer]
       │ HTTPS (только текст, без аудио)
       ▼
[Main API :3001 (/api/mock-interview/*)] ──► SQLite (только история и баллы, БЕЗ ответов)
       │ HTTP + X-Worker-Secret (асинхронно: 202 Accepted + polling)
       ▼
[Isolated Mock Worker :3002] (Bounded Queue + Concurrency Semaphore + Circuit Breaker)
       │ OpenAI-compatible HTTP (/v1/chat/completions)
       ▼
[Local LLM Server :8000] (vLLM / Ollama: Qwen2.5-7B-Instruct)
```

### Ключевые принципы системного дизайна
1. **Изоляция процессов**: `mock-worker` работает отдельным процессом (порт `3002`). Даже при пиковой нагрузке или перезапуске GPU-модели основной сайт (`:3001`) не тормозит и не падает.
2. **Backpressure и ограничение конкурентности**: `MOCK_WORKER_CONCURRENCY=2` защищает GPU от OOM, а `MOCK_WORKER_MAX_QUEUE=50` возвращает `503 Retry-After` вместо бесконечного роста RAM.
3. **Circuit Breaker**: после 5 подряд ошибок LLM воркер на 30 секунд переходит в режим быстрого отказа, не вешая HTTP-соединения.
4. **Zero-Retention**: аудио не сохраняется вообще; текстовые ответы живут только в RAM воркера во время оценки и обнуляются сразу после получения балла `0..3`. В SQLite записывается только итоговая статистика (выбранные темы, сложности, баллы, динамика).

## Запуск локальной модели Qwen2.5-7B-Instruct

### Вариант 1: vLLM (рекомендуется для GPU в продакшене)
```bash
vllm serve Qwen/Qwen2.5-7B-Instruct \
  --host 127.0.0.1 --port 8000 \
  --max-model-len 4096 \
  --gpu-memory-utilization 0.85
```

### Вариант 2: Ollama (простой запуск на CPU/GPU/Apple Silicon)
```bash
ollama pull qwen2.5:7b-instruct
# В backend/.env укажите:
# MOCK_LLM_BASE_URL=http://127.0.0.1:11434/v1
# MOCK_LLM_MODEL=qwen2.5:7b-instruct
```

## Переменные окружения (`backend/.env`)
```env
MOCK_WORKER_URL=http://127.0.0.1:3002
MOCK_WORKER_PORT=3002
MOCK_WORKER_SECRET=сгенерируйте_длинный_случайный_секрет
MOCK_WORKER_CONCURRENCY=2
MOCK_WORKER_MAX_QUEUE=50

MOCK_LLM_BASE_URL=http://127.0.0.1:8000/v1
MOCK_LLM_MODEL=Qwen/Qwen2.5-7B-Instruct
MOCK_LLM_TIMEOUT_MS=45000

# Опционально: серверный Whisper STT fallback (для браузеров без Web Speech API)
# MOCK_STT_URL=http://127.0.0.1:8001/v1/audio/transcriptions
# MOCK_STT_MODEL=whisper-1
```

## Запуск воркера
```bash
npm --prefix backend run mock-worker
```
Проверка состояния воркера: `curl http://127.0.0.1:3002/health`
