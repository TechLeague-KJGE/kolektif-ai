"""One minimal real call. Never prints the credential, prompt or raw response."""
from dotenv import load_dotenv
from app.gemini import generate

load_dotenv()
answer, status = generate("Jawab singkat. Berapa stok beras?", {"beras_kg": 2})
print("Gemini:",status)
raise SystemExit(0 if answer and status == "gemini" else 1)
