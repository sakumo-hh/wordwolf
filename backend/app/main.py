import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import rooms, ws

app = FastAPI(title="WordWolf API")

# 本番環境では ALLOWED_ORIGINS 環境変数にVercelのURLを設定する
# 例: ALLOWED_ORIGINS=https://wordwolf.vercel.app
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(rooms.router)
app.include_router(ws.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "allowed_origins": allowed_origins}
