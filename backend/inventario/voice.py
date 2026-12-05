from functools import lru_cache
from pathlib import Path

from django.conf import settings
from vosk import Model, SetLogLevel


VOICE_PHRASES = [
    "iniciar sesion",
    "ingresar",
    "entrar",
    "tareas",
    "tarea",
    "continuar",
    "siguiente",
    "iniciar",
    "empezar",
    "iniciar picking",
    "picking",
    "pantalla",
    "volver",
    "menu",
    "cero",
    "uno",
    "dos",
    "tres",
    "cuatro",
    "cinco",
    "seis",
    "siete",
    "ocho",
    "nueve",
    "diez",
    "once",
    "doce",
    "trece",
    "catorce",
    "quince",
    "dieciseis",
    "diecisiete",
    "dieciocho",
    "diecinueve",
    "veinte",
    "veintiuno",
    "veintidos",
    "veintitres",
    "veinticuatro",
    "veinticinco",
    "veintiseis",
    "veintisiete",
    "veintiocho",
    "veintinueve",
    "treinta",
    "cuarenta",
    "cincuenta",
    "sesenta",
    "setenta",
    "ochenta",
    "noventa",
    "cien",
    "ciento",
    "doscientos",
    "trescientos",
    "cuatrocientos",
    "quinientos",
    "seiscientos",
    "setecientos",
    "ochocientos",
    "novecientos",
    "mil",
    "[unk]",
]


@lru_cache(maxsize=1)
def get_voice_model():
    model_path = Path(settings.VOSK_MODEL_PATH)

    if not model_path.is_dir():
        raise FileNotFoundError(
            f"No se encontro el modelo Vosk en {model_path}"
        )

    SetLogLevel(-1)
    return Model(str(model_path))
