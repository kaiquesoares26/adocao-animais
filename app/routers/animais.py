from fastapi import APIRouter, HTTPException, status

try:
    from app.schemas.animal_schema import (
        AdocaoCreate,
        AdocaoResponse,
        AnimalCreate,
        AnimalResponse,
        MensagemResponse,
    )
except ModuleNotFoundError:
    # Mantém a execução documentada: entrar em app/ e rodar uvicorn main:app.
    from schemas.animal_schema import (
        AdocaoCreate,
        AdocaoResponse,
        AnimalCreate,
        AnimalResponse,
        MensagemResponse,
    )


router = APIRouter(tags=["Animais e adoções"])

# Armazenamento intencionalmente temporário, conforme o material de apoio.
# Os dados são descartados quando o processo da API é reiniciado.
animais: dict[int, AnimalResponse] = {}
adocoes: dict[int, AdocaoResponse] = {}
_proximo_animal_id = 1
_proxima_adocao_id = 1


@router.get("/animais", response_model=list[AnimalResponse])
def listar_animais():
    """Lista os animais cadastrados, disponíveis ou já adotados."""
    return list(animais.values())


@router.post(
    "/animais",
    response_model=AnimalResponse,
    status_code=status.HTTP_201_CREATED,
)
def cadastrar_animal(dados: AnimalCreate):
    global _proximo_animal_id
    animal = AnimalResponse(
        id=_proximo_animal_id,
        **dados.model_dump(),
        status="Disponível",
    )
    animais[animal.id] = animal
    _proximo_animal_id += 1
    return animal


@router.get("/animais/{animal_id}", response_model=AnimalResponse)
def buscar_animal(animal_id: int):
    animal = animais.get(animal_id)
    if animal is None:
        raise HTTPException(status_code=404, detail="Animal não encontrado.")
    return animal


@router.put("/animais/{animal_id}", response_model=AnimalResponse)
def alterar_animal(animal_id: int, dados: AnimalCreate):
    atual = animais.get(animal_id)
    if atual is None:
        raise HTTPException(status_code=404, detail="Animal não encontrado.")

    atualizado = AnimalResponse(
        id=animal_id,
        **dados.model_dump(),
        status=atual.status,
    )
    animais[animal_id] = atualizado
    return atualizado


@router.delete("/animais/{animal_id}", response_model=MensagemResponse)
def remover_animal(animal_id: int):
    if animal_id not in animais:
        raise HTTPException(status_code=404, detail="Animal não encontrado.")
    if any(adocao.id_animal == animal_id for adocao in adocoes.values()):
        raise HTTPException(
            status_code=409,
            detail="Não é possível remover um animal que possui adoção registrada.",
        )
    del animais[animal_id]
    return {"mensagem": "Animal removido com sucesso."}


@router.get("/adocoes", response_model=list[AdocaoResponse])
def listar_adocoes():
    return list(adocoes.values())


@router.post(
    "/adocoes",
    response_model=AdocaoResponse,
    status_code=status.HTTP_201_CREATED,
)
def registrar_adocao(dados: AdocaoCreate):
    global _proxima_adocao_id
    animal = animais.get(dados.id_animal)
    if animal is None:
        raise HTTPException(status_code=404, detail="Animal não encontrado.")
    if animal.status != "Disponível":
        raise HTTPException(
            status_code=409,
            detail="Este animal não está disponível para adoção.",
        )

    adocao = AdocaoResponse(
        id=_proxima_adocao_id,
        nome_adotante=dados.nome_adotante,
        telefone=dados.telefone,
        email=dados.email,
        id_animal=animal.id,
        nome_animal=animal.nome,
    )
    # A checagem e a atualização ocorrem na mesma operação síncrona.
    adocoes[adocao.id] = adocao
    animais[animal.id] = animal.model_copy(update={"status": "Adotado"})
    _proxima_adocao_id += 1
    return adocao
