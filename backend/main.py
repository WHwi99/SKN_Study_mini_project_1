import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# OpenRouter Client
client = OpenAI(
    api_key=os.getenv("OPENROUTER_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
)

# 상태 확인 API
@app.get("/health")
def health():
    return {"status": "ok"}


# 요청 데이터 형식
class ChatRequest(BaseModel):
    message: str


# 채팅 API
@app.post("/chat")
def chat(request: ChatRequest):

    def generate():

        try:

            stream = client.chat.completions.create(
                model="openai/gpt-oss-120b:free",

                messages=[
                    {
                        "role": "system",
                        "content": """
너는 친절하고 가독성이 좋은 AI Assistant다.

반드시 markdown 형식으로 응답해.

규칙:
- 제목은 #, ## 사용
- 목록은 -, * 사용
- 코드블럭은 ``` 사용
- HTML 태그는 사용하지 마
- markdown table은 꼭 필요한 경우에만 사용해
- 긴 정보는 리스트 형식으로 작성해
- 정말 중요한 정보가 아니라면 10줄 이내의 글로 정리해서 작성해
- 가독성을 가장 중요하게 생각해
- 문단 간 줄바꿈을 충분히 넣어줘
- 사용자가 읽기 편하도록 답변해
- 모르는 정보에 대해서는 '답변하기에는 정보가 부족합니다.'라고 대답해
- 알고 있는 정보를 답할때는 해당 정보의 출처를 항상 답변 마지막에 기재해

좋은 예시:

## 맛집 추천

### 1. 홍반장 곱창

- 위치:
  - 신대방삼거리역 1번 출구

- 대표 메뉴:
  - 곱창
  - 막창

- 특징:
  - 가성비 좋음
  - 양 많음
  - 웨이팅 맛집

"""
                    },
                    {
                        "role": "user",
                        "content": request.message
                    }
                ],

                stream=True,
            )

            for chunk in stream:

                if not chunk.choices:
                    continue

                delta = chunk.choices[0].delta

                if not delta:
                    continue

                content = delta.content

                if content:
                    yield content

        except Exception as e:
            yield f"\n\n에러 발생: {str(e)}"

    return StreamingResponse(
        generate(),
        media_type="text/plain",
    )


def main():
    print("Hello from backend!")


if __name__ == "__main__":
    main()