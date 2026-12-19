# Molly · Salud Familiar

[Probar la llamada](https://raupro.github.io/molly-salud-familiar/) · [Ver el recorrido de 30 segundos](media/Salud-Familiar-30s.mp4) · [Escuchar a Molly](media/Molly-demo.mp3)

Molly es una asistente virtual que llama en español para saber cómo se siente una persona, cómo le fue con sus medicamentos y si quedó algo pendiente. La familia puede revisar las respuestas antes de incorporarlas al expediente.

## Probá la demo

1. Abrí `index.html` o visitá la página de la demo.
2. Pulsá **Iniciar demo** y elegí las tres respuestas de Clara Montes, un personaje ficticio.
3. Revisá la nota para la familia. Podés descargarla como texto o empezar de nuevo para probar otras respuestas.

**Ver video** muestra el resto de Salud Familiar, desde el perfil de Clara hasta la búsqueda de información en un informe simulado.

## Cómo funciona

El piloto telefónico conecta Twilio, GPT-Live y ElevenLabs. Esta demo autónoma reproduce cuatro fragmentos de la voz de Molly y usa respuestas de ejemplo para mostrar cómo se arma la nota. Funciona sin instalar dependencias, pedir acceso al micrófono, hacer llamadas ni usar claves. Las elecciones permanecen en la memoria de la página. El video, los documentos que aparecen en él y las respuestas usan datos ficticios.

## Voz de ElevenLabs

Los audios provienen de las locuciones del proyecto, sintetizadas en español con **Eleven v4 Turbo** y la voz **Naty**. El reproductor permite interrumpir cada pregunta al elegir una respuesta. El archivo `media/Molly-demo.mp3` reúne los cuatro turnos para escucharlos de corrido.

Para crear otra versión, editá los textos en `generar_voz.py`. El programa opcional requiere Python 3.10 o superior, FFmpeg y una clave de [ElevenLabs Text to Speech](https://elevenlabs.io/docs/api-reference/text-to-speech/stream) configurada en el entorno local como `ELEVENLABS_API_KEY`. Podés elegir otra voz con `ELEVENLABS_VOICE_ID`.

```sh
python3 generar_voz.py --generar
```

El comando consume créditos y reemplaza los MP3 si termina correctamente. Mantené la clave fuera del navegador y del repositorio. Usá solo guiones ficticios.

## Desarrollo local

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Abrí [localhost:8080](http://127.0.0.1:8080). La interfaz utiliza HTML, CSS y JavaScript. Las tipografías DM Sans y Newsreader se incluyen con sus licencias en `fuentes/`.

Creado por [Raúl Guillén](https://github.com/RauPro) para la comunidad de Build Night.
