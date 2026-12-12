/* ==========================================================================
   HUERTO VECINAL - FUNCIONALIDAD DE LOS 3 SEGMENTOS
   ========================================================================== */

// --- 1. MENÚ HAMBURGUESA EN CELULAR ---
function toggleMenuHamburguesa() {
  const nav = document.getElementById('navIndex');
  const menu = document.getElementById('menuLargo');
  if (nav) nav.classList.toggle('abierto');
  if (menu) menu.classList.toggle('abierto');
}

// --- 2. CAMBIO DE PESTAÑAS DEL MENÚ LARGO ---
function abrirSeccion(idSeccion, btn) {
  document.querySelectorAll('.seccion-panel').forEach(panel => {
    panel.classList.remove('visible');
  });
  document.querySelectorAll('.tab-btn').forEach(boton => {
    boton.classList.remove('activa');
  });

  const destino = document.getElementById(idSeccion);
  if (destino) destino.classList.add('visible');
  if (btn) btn.classList.add('activa');

  if (window.innerWidth <= 768) {
    const menu = document.getElementById('menuLargo');
    if (menu) menu.classList.remove('abierto');
  }
}

// --- 3. BÚSQUEDA EN TIEMPO REAL ---
function buscarEnPagina(texto) {
  const filtro = texto.toLowerCase().trim();
  document.querySelectorAll('.filtrable').forEach(item => {
    const contenido = item.textContent.toLowerCase();
    item.style.display = contenido.includes(filtro) ? '' : 'none';
  });
}

// ==========================================================================
// SEGMENTO 1: MANTENIMIENTO (PLANTAS Y DÍAS DE VISITA)
// ==========================================================================
const infoPlantas = {
  tomate: {
    nombre: "Tomate de Huerto",
    imagen: "img/tomate.png",
    cuidado: "Necesita sol directo al menos 6 horas al día. Regar en la base cada 2 días sin mojar las hojas y colocar una estaca para sostener sus ramas."
  },
  lechuga: {
    nombre: "Lechuga Crespa",
    imagen: "img/lechuga.png",
    cuidado: "Prefiere semisombra o sol suave de la mañana. Mantener la tierra húmeda sin encharcar y cosechar las hojas exteriores poco a poco."
  },
  zanahoria: {
    nombre: "Zanahoria",
    imagen: "img/zanahoria.png",
    cuidado: "Requiere tierra suelta y profunda sin piedras para crecer recta. Regar de forma ligera y constante para que la raíz no se parta."
  },
  albahaca: {
    nombre: "Albahaca Aromática",
    imagen: "img/albahaca.png",
    cuidado: "Crece mejor en clima templado con buena luz. Cortar las puntas superiores cuando salgan flores para que siga dando hojas tiernas."
  },
  lavanda: {
    nombre: "Lavanda Ornamental",
    imagen: "img/lavanda.png",
    cuidado: "Planta resistente que pide mucho sol y poco riego. Ayuda a atraer abejas y mariposas que polinizan todo el huerto vecinal."
  },
  calendula: {
    nombre: "Caléndula Ornamental",
    imagen: "img/calendula.png",
    cuidado: "Florece casi todo el año con sol directo o semisombra. Regar dos veces por semana y retirar flores secas para mantener el jardín sano."
  }
};

function mostrarInfoPlanta(clave, elementoCard) {
  document.querySelectorAll('.card-planta').forEach(card => {
    card.classList.remove('seleccionada');
  });
  if (elementoCard) elementoCard.classList.add('seleccionada');

  const planta = infoPlantas[clave];
  const detalle = document.getElementById('fichaPlantaDetalle');
  if (planta && detalle) {
    detalle.innerHTML = `
      <img src="${planta.imagen}" alt="${planta.nombre}">
      <div>
        <h3>🌱 ${planta.nombre}</h3>
        <p><strong>Indicaciones de cuidado:</strong> ${planta.cuidado}</p>
      </div>
    `;
  }
}

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

function cargarDiasVisita() {
  const grid = document.getElementById('gridDiasVisita');
  if (!grid) return;

  let marcados = JSON.parse(localStorage.getItem('hv_visitas_s1')) || ["Lunes", "Miércoles", "Sábado"];
  grid.innerHTML = '';

  diasSemana.forEach(dia => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const activo = marcados.includes(dia);
    btn.className = 'dia-btn' + (activo ? ' marcado' : '');
    btn.textContent = activo ? `✔ ${dia}` : dia;
    btn.onclick = () => {
      if (marcados.includes(dia)) {
        marcados = marcados.filter(d => d !== dia);
      } else {
        marcados.push(dia);
      }
      localStorage.setItem('hv_visitas_s1', JSON.stringify(marcados));
      cargarDiasVisita();
    };
    grid.appendChild(btn);
  });

  renderizarGraficoVisitas(marcados.length);
}

function renderizarGraficoVisitas(diasSemanaActual) {
  const datosSemanas = [
    { etiqueta: "Semana 1", cantidad: 2 },
    { etiqueta: "Semana 2", cantidad: 4 },
    { etiqueta: "Semana 3", cantidad: 3 },
    { etiqueta: "Semana 4 (Actual)", cantidad: diasSemanaActual }
  ];

  const mayor = datosSemanas.reduce((max, item) => (item.cantidad >= max.cantidad ? item : max));
  const contBarras = document.getElementById('contenedorBarras');
  const resumen = document.getElementById('textoFrecuenciaSemanal');
  if (!contBarras || !resumen) return;

  contBarras.innerHTML = '';
  datosSemanas.forEach(sem => {
    const altoPx = Math.max((sem.cantidad / 7) * 135, 12);
    const esTop = sem.cantidad === mayor.cantidad && sem.cantidad > 0;
    contBarras.innerHTML += `
      <div class="barra-item">
        <span class="barra-valor">${sem.cantidad} días</span>
        <div class="barra-relleno ${esTop ? 'destacada' : ''}" style="height:${altoPx}px;"></div>
        <span class="barra-etiqueta">${sem.etiqueta}</span>
      </div>
    `;
  });

  resumen.textContent = mayor.cantidad > 0
    ? `La semana con mayor frecuencia de asistencia es ${mayor.etiqueta} con ${mayor.cantidad} días registrados.`
    : "Marca los días de la semana en los que asististe para ver tu frecuencia.";
}

// ==========================================================================
// SEGMENTO 2: PERSONAS CON EXPERIENCIA + ASISTENTE DE CONSULTAS
// ==========================================================================
function cargarTablaLideres() {
  const tbody = document.getElementById('cuerpoTablaLideres');
  if (!tbody) return;

  const baseLideres = [
    { nombre: "Marta Solís (Líder de Cultivo)", dia: "Lunes", fecha: "14/12/2026", hora: "08:30 - 11:30", rol: "Líder con experiencia" },
    { nombre: "Carlos Paredes (Líder de Riego)", dia: "Lunes", fecha: "14/12/2026", hora: "15:00 - 17:30", rol: "Líder con experiencia" },
    { nombre: "Elena Quispe (Líder Ornamental)", dia: "Miércoles", fecha: "16/12/2026", hora: "09:00 - 12:00", rol: "Líder con experiencia" },
    { nombre: "Jorge Mendoza (Líder Compost)", dia: "Sábado", fecha: "19/12/2026", hora: "09:30 - 13:00", rol: "Líder con experiencia" }
  ];

  const voluntariosSeg3 = JSON.parse(localStorage.getItem('hv_disponibilidad_s3')) || [];
  const listaCompleta = [...baseLideres, ...voluntariosSeg3];

  tbody.innerHTML = '';
  listaCompleta.forEach(reg => {
    const tr = document.createElement('tr');
    tr.className = 'filtrable';
    tr.innerHTML = `
      <td><strong>${reg.nombre}</strong></td>
      <td>${reg.dia}</td>
      <td>${reg.fecha}</td>
      <td>${reg.hora}</td>
      <td><span class="pill-verde">Disponible · ${reg.rol}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function toggleChatConsultas() {
  const caja = document.getElementById('cajaChatIA');
  if (caja) caja.classList.toggle('abierta');
}

function enviarPreguntaIA() {
  const input = document.getElementById('campoPreguntaIA');
  const cuerpo = document.getElementById('chatCuerpo');
  if (!input || !cuerpo || !input.value.trim()) return;

  const texto = input.value.trim();
  cuerpo.innerHTML += `<div class="burbuja-user">${texto}</div>`;
  input.value = '';

  const respuesta = responderDudaHuerto(texto);
  setTimeout(() => {
    cuerpo.innerHTML += `<div class="burbuja-ia"><strong>Asistente:</strong> ${respuesta}</div>`;
    cuerpo.scrollTop = cuerpo.scrollHeight;
  }, 220);
}

function responderDudaHuerto(pregunta) {
  const p = pregunta.toLowerCase();
  if (p.includes('riego') || p.includes('regar') || p.includes('agua')) {
    return "Riega temprano en la mañana o al atardecer para que el sol no evapore el agua. Si al tocar la tierra a 2 cm está seca, es momento de regar.";
  }
  if (p.includes('tomate')) {
    return "El tomate necesita al menos 6 horas de sol directo, riego regular en la base y una guía o estaca para sostener sus ramas.";
  }
  if (p.includes('lechuga')) {
    return "La lechuga crece muy bien en semisombra con tierra húmeda. Se cosecha a los 45 o 55 días cortando primero las hojas externas.";
  }
  if (p.includes('zanahoria')) {
    return "Siembra la zanahoria en tierra suelta y profunda sin piedras. Estará lista para cosechar entre los 70 y 80 días.";
  }
  if (p.includes('abono') || p.includes('compost') || p.includes('tierra')) {
    return "Agrega compost maduro antes de sembrar para nutrir la tierra y ayudar a conservar mejor la humedad.";
  }
  if (p.includes('plaga') || p.includes('bicho') || p.includes('hoja')) {
    return "Si aparecen pulgones u hojas mordidas, revisa el envés de las hojas y aplica agua con jabón neutro suave al caer la tarde.";
  }
  if (p.includes('lunes') || p.includes('horario') || p.includes('disponib') || p.includes('lider')) {
    return "En la tabla de disponibilidad puedes revisar quiénes asisten los lunes y demás días con su fecha y hora exacta.";
  }
  return "Puedo ayudarte con dudas sobre riego, preparación de tierra, compost, tiempos de cosecha y cuidado de tomates, lechugas, zanahorias, albahaca, lavanda o caléndula.";
}

// ==========================================================================
// SEGMENTO 3: DISPONIBILIDAD DE TIEMPO
// ==========================================================================
const tareasBase = [
  { id: 1, titulo: "Regar cama de lechugas y albahaca", disponible: true, responsable: "" },
  { id: 2, titulo: "Limpiar pasillos y recoger hojas secas", disponible: true, responsable: "" },
  { id: 3, titulo: "Poda de tomates (Ya asignada)", disponible: false, responsable: "No disponible" },
  { id: 4, titulo: "Mezclar compost en parcela comunitaria sur", disponible: true, responsable: "" },
  { id: 5, titulo: "Trasplante de lavanda (Sin plantines hoy)", disponible: false, responsable: "No disponible" }
];

function iniciarSegmento3() {
  if (!document.getElementById('contenedorTareasS3')) return;

  const inputNombre = document.getElementById('nombreUsuarioS3');
  const guardado = localStorage.getItem('hv_usuario_s3') || "";
  if (inputNombre) {
    inputNombre.value = guardado;
    inputNombre.addEventListener('input', () => {
      localStorage.setItem('hv_usuario_s3', inputNombre.value.trim());
      cargarMiHorarioPrivado();
    });
  }

  renderizarTareasS3();
  cargarMiHorarioPrivado();
}

function renderizarTareasS3() {
  const cont = document.getElementById('contenedorTareasS3');
  if (!cont) return;

  const tareas = JSON.parse(localStorage.getItem('hv_tareas_s3')) || tareasBase;
  cont.innerHTML = '';

  tareas.forEach(t => {
    const card = document.createElement('div');
    card.className = `tarea-card filtrable ${t.disponible ? 'disponible' : 'no-disponible'}`;

    let derecha = '';
    if (!t.disponible) {
      derecha = `<span><strong>No disponible</strong></span>`;
    } else if (t.responsable) {
      derecha = `<span class="etiqueta-asignado">✔ Lo hará: ${t.responsable}</span>`;
    } else {
      derecha = `<button type="button" class="btn-accion-verde" onclick="asignarTareaS3(${t.id})">Marcar tarea</button>`;
    }

    card.innerHTML = `
      <div>
        <strong>${t.titulo}</strong>
        <div style="font-size:0.84rem; margin-top:2px;">${t.disponible ? 'Disponible' : 'No disponible'}</div>
      </div>
      <div>${derecha}</div>
    `;
    cont.appendChild(card);
  });
}

function asignarTareaS3(id) {
  const inputNombre = document.getElementById('nombreUsuarioS3');
  const nombre = inputNombre ? inputNombre.value.trim() : "";
  if (!nombre) {
    alert("Escribe tu nombre arriba antes de marcar una tarea disponible.");
    if (inputNombre) inputNombre.focus();
    return;
  }

  let tareas = JSON.parse(localStorage.getItem('hv_tareas_s3')) || tareasBase;
  tareas = tareas.map(t => (t.id === id && t.disponible ? { ...t, responsable: nombre } : t));
  localStorage.setItem('hv_tareas_s3', JSON.stringify(tareas));
  renderizarTareasS3();
}

function guardarDiaDisponibleS3() {
  const nombre = document.getElementById('regNombreS3').value.trim();
  const dia = document.getElementById('regDiaS3').value;
  const fecha = document.getElementById('regFechaS3').value;
  const hora = document.getElementById('regHoraS3').value.trim();

  if (!nombre || !fecha || !hora) {
    alert("Completa tu nombre, fecha y hora disponible para enviarlo a los líderes.");
    return;
  }

  localStorage.setItem('hv_usuario_s3', nombre);
  const inputSuperior = document.getElementById('nombreUsuarioS3');
  if (inputSuperior) inputSuperior.value = nombre;

  const lista = JSON.parse(localStorage.getItem('hv_disponibilidad_s3')) || [];
  lista.push({
    nombre: nombre,
    dia: dia,
    fecha: fecha,
    hora: hora,
    rol: "Voluntario"
  });
  localStorage.setItem('hv_disponibilidad_s3', JSON.stringify(lista));

  const msg = document.getElementById('confirmacionLideres');
  if (msg) {
    msg.textContent = `✔ Día registrado para ${nombre} (${dia} ${fecha}, ${hora}). Los líderes del Segmento 2 ya pueden verlo.`;
  }

  cargarMiHorarioPrivado();
}

function cargarMiHorarioPrivado() {
  const tbody = document.getElementById('cuerpoMiHorario');
  const spanUsuario = document.getElementById('nombrePrivadoActivo');
  if (!tbody) return;

  const nombreOriginal = (localStorage.getItem('hv_usuario_s3') || "").trim();
  const nombreClave = nombreOriginal.toLowerCase();

  if (spanUsuario) {
    spanUsuario.textContent = nombreOriginal || "Sin identificar";
  }

  const todos = JSON.parse(localStorage.getItem('hv_disponibilidad_s3')) || [];
  const propios = nombreClave
    ? todos.filter(item => item.nombre.trim().toLowerCase() === nombreClave)
    : [];

  tbody.innerHTML = '';
  if (propios.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3">No tienes horarios registrados aún con tu nombre.</td></tr>`;
    return;
  }

  propios.forEach(item => {
    tbody.innerHTML += `
      <tr class="filtrable">
        <td><strong>${item.dia}</strong></td>
        <td>${item.fecha}</td>
        <td>${item.hora}</td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  cargarDiasVisita();
  cargarTablaLideres();
  iniciarSegmento3();
});
