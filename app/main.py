from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    from app.routers.animais import router as animais_router
except ModuleNotFoundError:
    # Também funciona pelo comando uvicorn main:app dentro da pasta app.
    from routers.animais import router as animais_router

app = FastAPI(
    title="API Adoção de Animais",
    version="1.0.0",
    description="API REST para gerenciamento de animais disponíveis para adoção."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(animais_router)

@app.get("/")
def inicio():
    return {
        "mensagem": "API de Adoção de Animais em execução."
    }

