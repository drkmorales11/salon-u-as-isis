// 1. Navegación tipo menú (secciones separadas o "Ver todo")
const navBotones = document.querySelectorAll('.nav-btn');
const seccionesVista = document.querySelectorAll('.seccion-vista');
const btnIrReservar = document.querySelector('.ir-reservar');
const btnIrServicios = document.querySelector('.ir-servicios');

function mostrarSeccion(objetivo) {
    navBotones.forEach((btn) => {
        btn.classList.toggle('activo', btn.dataset.seccion === objetivo);
    });

    seccionesVista.forEach((sec) => {
        if (objetivo === 'todo') {
            sec.classList.add('activa');
        } else {
            sec.classList.toggle('activa', sec.id === objetivo);
        }
    });

    const destino = objetivo === 'todo'
        ? document.querySelector('.contenedor-secciones')
        : document.getElementById(objetivo);

    destino?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

navBotones.forEach((btn) => {
    btn.addEventListener('click', () => mostrarSeccion(btn.dataset.seccion));
});

btnIrReservar?.addEventListener('click', () => mostrarSeccion('citas'));
btnIrServicios?.addEventListener('click', () => mostrarSeccion('servicios'));

// 2. Filtro de galería
const botonesFiltro = document.querySelectorAll('.filtro-btn');
const fotosGaleria = document.querySelectorAll('.foto');

botonesFiltro.forEach((boton) => {
    boton.addEventListener('click', () => {
        botonesFiltro.forEach((btn) => btn.classList.remove('activo'));
        boton.classList.add('activo');

        const categoria = boton.dataset.categoria;

        fotosGaleria.forEach((foto) => {
            const coincide = categoria === 'todos' || foto.dataset.categoria === categoria;
            foto.classList.toggle('oculta', !coincide);
        });
    });
});

// 3. Calculadora de precio estimado (Servicio + Estilo)
const selectServicio = document.getElementById('servicio');
const selectEstilo = document.getElementById('estilo');
const totalEstimadoEl = document.getElementById('totalEstimado');

function calcularEstimado() {
    const opcionServicio = selectServicio.options[selectServicio.selectedIndex];
    const opcionEstilo = selectEstilo.options[selectEstilo.selectedIndex];

    const precioBase = Number(opcionServicio?.dataset.precio || 0);
    const precioEstilo = Number(opcionEstilo?.dataset.extra || 0);
    const total = precioBase + precioEstilo;

    totalEstimadoEl.textContent = `$${total} MXN`;
    return total;
}

selectServicio.addEventListener('change', calcularEstimado);
selectEstilo.addEventListener('change', calcularEstimado);

// 4. Gestión de citas con localStorage
const formCita = document.getElementById('formCita');
const mensajeExito = document.getElementById('mensajeExito');
const listaCitasEl = document.getElementById('listaCitas');
const btnLimpiarCitas = document.getElementById('btnLimpiarCitas');

const CLAVE_STORAGE = 'luxe_studio_citas_v4';

function obtenerCitas() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_STORAGE)) || [];
    } catch {
        return [];
    }
}

function guardarCitas(citas) {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(citas));
}

function formatearFecha(valorFecha) {
    if (!valorFecha) return '';
    const fechaObj = new Date(valorFecha);
    if (Number.isNaN(fechaObj.getTime())) return valorFecha;
    return fechaObj.toLocaleString('es-MX', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
}

function renderizarCitas() {
    const citas = obtenerCitas();
    listaCitasEl.innerHTML = '';

    if (citas.length === 0) {
        listaCitasEl.innerHTML = '<li class="vacio">Aún no hay citas registradas.</li>';
        return;
    }

    citas.forEach((cita) => {
        const li = document.createElement('li');
        li.className = 'cita-item';

        const infoDiv = document.createElement('div');
        const titulo = document.createElement('strong');
        titulo.textContent = `${cita.nombre} — ${cita.servicio}`;

        const detalle = document.createElement('span');
        detalle.textContent = `Estilo: ${cita.estilo} · ${formatearFecha(cita.fecha)} · $${cita.total} MXN`;

        infoDiv.appendChild(titulo);
        infoDiv.appendChild(detalle);

        const btnEliminar = document.createElement('button');
        btnEliminar.type = 'button';
        btnEliminar.className = 'btn-eliminar';
        btnEliminar.textContent = 'Cancelar';
        btnEliminar.addEventListener('click', () => {
            const actualizadas = obtenerCitas().filter((item) => item.id !== cita.id);
            guardarCitas(actualizadas);
            renderizarCitas();
        });

        li.appendChild(infoDiv);
        li.appendChild(btnEliminar);
        listaCitasEl.appendChild(li);
    });
}

formCita.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const servicio = selectServicio.value;
    const estilo = selectEstilo.value;
    const fecha = document.getElementById('fecha').value;
    const total = calcularEstimado();

    if (!nombre || !telefono || !servicio || !estilo || !fecha) return;

    const nuevaCita = {
        id: Date.now(),
        nombre,
        telefono,
        servicio,
        estilo,
        fecha,
        total
    };

    const citasActuales = obtenerCitas();
    citasActuales.unshift(nuevaCita);
    guardarCitas(citasActuales);
    renderizarCitas();

    mensajeExito.textContent = `Cita registrada para ${nombre} (${servicio}, estilo ${estilo}) — Estimado: $${total} MXN.`;
    mensajeExito.classList.remove('hidden');

    formCita.reset();
    calcularEstimado();
});

btnLimpiarCitas.addEventListener('click', () => {
    localStorage.removeItem(CLAVE_STORAGE);
    renderizarCitas();
});

// Inicializar vista
calcularEstimado();
renderizarCitas();