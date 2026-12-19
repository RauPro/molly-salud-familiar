"""Genera otra versión de los cuatro turnos de Molly con ElevenLabs. Solo para uso local."""

import argparse
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from urllib.error import URLError
from urllib.request import Request, urlopen

GUIONES = {
    "bienestar": "Hola, soy Moli, la asistente virtual de Salud Familiar. ¿Cómo te has sentido hoy?",
    "tomas": "¿Cómo te fue con las tomas de hoy?",
    "pendientes": "¿Quedó algo pendiente que quieras que anote?",
    "cierre": "Gracias por contarme. Tu familiar revisará tus respuestas antes de agregarlas al expediente. Que estés bien.",
}
MEDIA = Path(__file__).resolve().parent / "media"


def sintetizar(texto, destino, voz, clave):
    cuerpo = {"text": texto, "model_id": "eleven_v4_turbo", "language_code": "es",
              "voice_settings": {"stability": 0.45}}
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voz}/stream?output_format=mp3_44100_128"
    peticion = Request(url, data=json.dumps(cuerpo).encode(),
                       headers={"xi-api-key": clave, "Content-Type": "application/json"})
    with urlopen(peticion, timeout=30) as respuesta:
        if respuesta.info().get_content_type() != "audio/mpeg":
            raise ValueError("La API no devolvió un MP3.")
        destino.write_bytes(respuesta.read())


def generar():
    voz = os.environ.get("ELEVENLABS_VOICE_ID", "gEYQg8jsDksPmY0nq1Ep")
    clave = os.environ.get("ELEVENLABS_API_KEY")
    if not clave or not re.fullmatch(r"[a-zA-Z0-9_-]{10,64}", voz):
        raise SystemExit("Revisá la clave y el identificador de voz en el entorno local.")
    with TemporaryDirectory(dir=MEDIA) as carpeta:
        tmp = Path(carpeta)
        entradas = []
        for nombre, texto in GUIONES.items():
            ruta = tmp / f"{nombre}.mp3"
            sintetizar(texto, ruta, voz, clave)
            entradas.extend(["-i", str(ruta)])
        filtro = "".join(f"[{i}:a]apad=pad_dur=0.5[a{i}];" for i in range(3))
        filtro += "[a0][a1][a2][3:a]concat=n=4:v=0:a=1"
        subprocess.run(["ffmpeg", "-v", "error", *entradas, "-filter_complex", filtro,
                        "-b:a", "96k", str(tmp / "Molly-demo.mp3")], check=True)
        for pista in tmp.glob("*.mp3"):
            pista.replace(MEDIA / pista.name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true", help="Consume créditos y reemplaza los audios de la demo")
    if parser.parse_args().generar:
        try:
            generar()
        except (URLError, ValueError, OSError, subprocess.CalledProcessError):
            raise SystemExit("No se pudo generar el audio. Revisá el acceso a ElevenLabs y FFmpeg.") from None
    else:
        parser.print_help()
