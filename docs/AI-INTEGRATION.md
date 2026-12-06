# SiliconFlow learning assistant

Keep the existing Sites identity and D1 progress API. All model calls run on the Worker with the ignored local/hosted `SILICONFLOW_API_KEY`; browsers never receive credentials. Use the current verified `Qwen/Qwen3-8B` text model and `Kwai-Kolors/Kolors` image model. Models are server configuration, not user input.

Deliver professional scenario dialogue, reading explanation, writing feedback and vocabulary illustrations. Speech playback uses existing device voices; microphone dictation is optional browser capability, not pronunciation scoring. Assistant outputs are suggestions, not verified professional conclusions or language certificates.

AI requires login, same-origin requests, bounded inputs and output tokens. D1 atomically reserves daily requests (default per user 30 text / 3 images, globally 200 text / 10 images, UTC days). Attempts including provider failures count. A request UUID and content hash provide idempotency. R2 stores generated illustrations under the authenticated user's namespace; URLs expire upstream, so they are copied promptly and served through authenticated same-origin endpoints. Text history and image references use validated existing studio draft storage and cloud sync. No raw audio upload is added.

Validation: real provider text/image probes, SQLite tests for ownership/quota/idempotency/error filtering, browser tests with a controlled provider boundary, full original regression suite, Worker build, production deployment and logs. Preserve existing migrations and append `0001_ai.sql`. Preserve public audience and original course IDs/storage compatibility.
