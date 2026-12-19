"use strict";

const turnos = [
  {
    tema: "Bienestar", pista: "bienestar", pregunta: "¿Cómo te has sentido hoy?",
    respuestas: ["Bien, hoy salí a caminar.", "Me siento algo cansada.", "Prefiero omitir esta pregunta."],
  },
  {
    tema: "Medicamentos", pista: "tomas", pregunta: "¿Cómo te fue con las tomas de hoy?",
    respuestas: ["Tomé todo lo que tenía previsto.", "Me quedó una toma pendiente.", "No lo recuerdo con seguridad."],
  },
  {
    tema: "Pendientes", pista: "pendientes", pregunta: "¿Quedó algo pendiente que quieras que anote?",
    respuestas: ["Quiero confirmar mi próxima cita.", "Necesito llevar los informes.", "Nada más por hoy, gracias."],
  },
];

const buscar = (selector) => document.querySelector(selector);
const audio = buscar("audio");
const video = buscar("video");
const dialogo = buscar("dialog");
const elegidas = [];
const barras = Array.from({length: 63}, (_, i) => {
  const barra = document.createElement("i");
  barra.style.height = (4 + Math.abs(Math.sin(i * 8) * Math.cos(i * .19)) * 22) + "px";
  return buscar("#onda").appendChild(barra);
});

function mostrar(id) {
  for (const pantalla of ["portada", "turno", "final"]) {
    buscar("#" + pantalla).hidden = pantalla !== id;
  }
  document.body.classList.toggle("en-curso", id !== "portada");
}

function actualizar() {
  const activa = !audio.paused && !audio.ended;
  buscar("#icono path").setAttribute("d", activa ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4v16l13-8Z");
  buscar("#play").setAttribute("aria-label", activa ? "Pausar audio" : "Reproducir audio de Molly");
  const total = audio.duration || 0;
  const resto = Math.max(0, Math.ceil(total - audio.currentTime));
  buscar("#tiempo").textContent = "0:" + String(resto).padStart(2, "0");
  barras.forEach((b, i) => b.classList.toggle("suena", i / barras.length < audio.currentTime / total));
}

function reproducir() {
  audio.play().catch((error) => {
    if (error.name !== "AbortError") buscar("#nombrePista").textContent = "Pulsá para escuchar";
  });
}

function cambiarAudio(archivo, titulo, iniciar = true) {
  audio.pause();
  audio.src = "media/" + archivo + ".mp3";
  buscar("#nombrePista").textContent = titulo;
  actualizar();
  if (iniciar) reproducir();
}

function preguntar() {
  const n = elegidas.length;
  if (n === turnos.length) return terminar();
  mostrar("turno");
  const turno = turnos[n];
  buscar("#paso").textContent = "Pregunta " + (n + 1) + " de 3 · " + turno.tema;
  buscar("#pregunta").textContent = turno.pregunta;
  buscar("#opciones").replaceChildren(...turno.respuestas.map((opcion) => {
    const boton = document.createElement("button");
    boton.textContent = opcion;
    boton.onclick = () => {
      elegidas.push(opcion);
      preguntar();
    };
    return boton;
  }));
  buscar("#pregunta").focus({preventScroll: true});
  cambiarAudio(turno.pista, "Molly · " + turno.tema);
}

function terminar() {
  mostrar("final");
  buscar("#resumen").replaceChildren(...turnos.map((turno, i) => {
    const fila = document.createElement("div");
    const titulo = document.createElement("dt");
    titulo.textContent = turno.tema;
    const dato = document.createElement("dd");
    dato.textContent = elegidas[i];
    fila.append(titulo, dato);
    return fila;
  }));
  buscar("#final h2").focus({preventScroll: true});
  cambiarAudio("cierre", "Molly · Despedida");
}

buscar("#descargar").onclick = () => {
  const nota = ["Salud Familiar · DEMOSTRACIÓN", "Clara Montes · Datos ficticios",
    "Borrador de seguimiento para revisión familiar.", ...turnos.map((t, i) => t.tema + "\n" + elegidas[i])];
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([nota.join("\n\n")], {type: "text/plain;charset=utf-8"}));
  enlace.download = "Nota-Clara-demo.txt";
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
};

buscar("#iniciar").onclick = preguntar;
document.querySelectorAll("[data-reset]").forEach((boton) => {
  boton.onclick = () => {
    elegidas.length = 0;
    buscar("#resumen").replaceChildren();
    mostrar("portada");
    cambiarAudio("Molly-demo", "Escuchá a Molly", false);
    buscar("#iniciar").focus({preventScroll: true});
  };
});
buscar("#play").onclick = () => audio.paused ? reproducir() : audio.pause();
for (const evento of ["timeupdate", "loadedmetadata", "play", "pause", "ended"]) {
  audio.addEventListener(evento, actualizar);
}
buscar("#ver").onclick = () => {
  audio.pause();
  dialogo.showModal();
  video.play().catch(() => {});
};
buscar("#cerrar").onclick = () => dialogo.close();
dialogo.addEventListener("close", () => video.pause());
if (audio.readyState) actualizar();
