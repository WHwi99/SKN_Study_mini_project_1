# Minimal Agent App

FastAPI backend와 React frontend를 사용한 최소 AI 채팅 앱입니다.

사용자가 frontend에서 메시지를 입력하면 backend가 OpenRouter API를 호출하고, 응답을 streaming 방식으로 frontend에 전달합니다.

## Project Structure

```bash
minimal-agent-app/
├── backend/
│   ├── main.py
│   ├── pyproject.toml
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── tailwind.config.js
│   └── README.md
│
└── README.md
```

## Tech Stack

### Frontend
- Vite
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- react-markdown

### Backend
- FastAPI
- Uvicorn
- OpenAI SDK
- python-dotenv

### Provider
- OpenRouter
- Model: `openai/gpt-oss-120b:free`

## Environment Variables

backend 폴더 안에 `.env` 파일을 생성하고 아래 값을 설정합니다.

```env
OPENROUTER_API_KEY=your_openrouter_api_key
```

실제 `.env` 파일은 제출하지 않습니다.  
대신 `.env.example` 파일만 제출합니다.

## Run Backend

```bash
cd backend
pip install fastapi uvicorn openai python-dotenv
uvicorn main:app --reload
python -m uvicorn main:app --reload
```

Backend runs on:

```text
http://localhost:8000
```

Health check:

```text
GET http://localhost:8000/health
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## API Contract

### POST /chat

Frontend sends:

```json
{
  "message": "안녕하세요"
}
```

Backend returns:

```text
text/plain streaming response
```

Example stream chunks:

```text
안녕
하세요
! 무엇을 도와드릴까요?
```

Frontend reads the stream using:

- `ReadableStream`
- `TextDecoder`
- `reader.read()`

## Notes

- API key는 frontend에 두지 않습니다.
- API key는 backend의 `.env`에서만 관리합니다.
- `+`, 마이크, 웨이브 버튼은 현재 UI placeholder입니다.
- AI 응답은 Markdown으로 렌더링됩니다.