from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, field_validator

class AnimalCreate(BaseModel):
    nome: str = Field(min_length=1, max_length=80)
    especie: str = Field(min_length=1, max_length=40)
    raca: str = Field(default="", max_length=80)
    idade: int = Field(ge=0, le=100)
    porte: str = Field(default="", max_length=30)

    @field_validator("nome", "especie", "raca", "porte")
    @classmethod
    def remover_espacos_externos(cls, value: str) -> str:
        return value.strip()

class AnimalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nome: str
    especie: str
    raca: str
    idade: int
    porte: str
    status: str


class AdocaoCreate(BaseModel):
    nome_adotante: str = Field(min_length=1, max_length=100)
    telefone: str = Field(min_length=1, max_length=30)
    email: str = Field(min_length=3, max_length=254)
    id_animal: int = Field(gt=0)

    @field_validator("nome_adotante", "telefone", "email")
    @classmethod
    def remover_espacos_externos(cls, value: str) -> str:
        return value.strip()


class AdocaoResponse(BaseModel):
    id: int
    nome_adotante: str
    telefone: str
    email: str
    id_animal: int
    nome_animal: str
    data: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class MensagemResponse(BaseModel):
    mensagem: str
