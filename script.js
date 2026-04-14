// 1. Memoria Local
let tareas = JSON.parse(localStorage.getItem('admin_tareas')) || [];
let editandoId = null;

// Formularios e inputs
const formTarea = document.getElementById('form-tarea');
const inputTitulo = document.getElementById('titulo');
const inputDesc = document.getElementById('descripcion');
const selectPrio = document.getElementById('prioridad');
const inputFecha = document.getElementById('fecha');
const selectEstado = document.getElementById('estado');
const inputBuscador = document.getElementById('input-buscador');

// Setear fecha de hoy
function setearFecha() {
    inputFecha.value = new Date().toISOString().split('T')[0];
}
setearFecha();

// 2. Guardar Tarea
formTarea.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const nuevaTarea = {
        id: editandoId ? editandoId : Date.now(),
        titulo: inputTitulo.value.trim(),
        descripcion: inputDesc.value.trim(),
        prioridad: selectPrio.value,
        fecha: inputFecha.value,
        estado: selectEstado.value
    };

    if (editandoId) {
        const indice = tareas.findIndex(t => t.id === editandoId);
        tareas[indice] = nuevaTarea;
        editandoId = null;
        document.getElementById('btn-guardar').innerHTML = '<i class="fas fa-plus"></i> Crear Tarea';
    } else {
        tareas.push(nuevaTarea);
    }

    guardarYRenderizar();
    formTarea.reset();
    setearFecha();
});

// 3. Función principal de dibujado y cálculo
function guardarYRenderizar() {
    // Guardar en disco duro del navegador
    localStorage.setItem('admin_tareas', JSON.stringify(tareas));

    // A. ACTUALIZAR DASHBOARD
    document.getElementById('metrica-total').textContent = tareas.length;
    document.getElementById('metrica-pendientes').textContent = tareas.filter(t => t.estado === 'pendiente').length;
    document.getElementById('metrica-progreso').textContent = tareas.filter(t => t.estado === 'progreso').length;
    document.getElementById('metrica-completadas').textContent = tareas.filter(t => t.estado === 'completada').length;

    // Actualizar contadores de las columnas
    document.getElementById('cont-pendiente').textContent = tareas.filter(t => t.estado === 'pendiente').length;
    document.getElementById('cont-progreso').textContent = tareas.filter(t => t.estado === 'progreso').length;
    document.getElementById('cont-completada').textContent = tareas.filter(t => t.estado === 'completada').length;

    // Limpiar las 3 zonas del tablero
    const zonaPendiente = document.getElementById('zona-pendiente');
    const zonaProgreso = document.getElementById('zona-progreso');
    const zonaCompletada = document.getElementById('zona-completada');
    
    zonaPendiente.innerHTML = '';
    zonaProgreso.innerHTML = '';
    zonaCompletada.innerHTML = '';

    // B. APLICAR BUSCADOR Y DIBUJAR TARJETAS
    const textoBuscador = inputBuscador.value.toLowerCase();
    
    const tareasFiltradas = tareas.filter(t => 
        t.titulo.toLowerCase().includes(textoBuscador) || 
        t.descripcion.toLowerCase().includes(textoBuscador)
    );

    tareasFiltradas.forEach(tarea => {
        const tarjeta = document.createElement('div');
        tarjeta.className = `tarjeta-tarea border-${tarea.prioridad}`;
        
        const fechaFormateada = tarea.fecha.split('-').reverse().join('/');

        tarjeta.innerHTML = `
            <div class="tarjeta-cabecera">
                <h4>${tarea.titulo}</h4>
                <span class="etiqueta-prioridad pri-${tarea.prioridad}">${tarea.prioridad}</span>
            </div>
            <p class="tarjeta-descripcion">${tarea.descripcion || 'Sin descripción adicional.'}</p>
            
            <div style="margin-bottom: 10px;">
                <select class="cambiar-estado" onchange="cambiarEstadoDesdeTarjeta(${tarea.id}, this.value)">
                    <option value="pendiente" ${tarea.estado === 'pendiente' ? 'selected' : ''}>Mover a Pendiente</option>
                    <option value="progreso" ${tarea.estado === 'progreso' ? 'selected' : ''}>Mover a En Progreso</option>
                    <option value="completada" ${tarea.estado === 'completada' ? 'selected' : ''}>Mover a Completada</option>
                </select>
            </div>

            <div class="tarjeta-pie">
                <div class="fecha-limite"><i class="far fa-calendar-alt"></i> ${fechaFormateada}</div>
                <div class="acciones-tarea">
                    <button class="btn-icono btn-futuro" title="Próximamente: Enviar por WhatsApp"><i class="fab fa-whatsapp"></i></button>
                    <button class="btn-icono btn-futuro" title="Próximamente: Enviar por Email"><i class="far fa-envelope"></i></button>
                    
                    <button class="btn-icono" onclick="editarTarea(${tarea.id})" title="Editar"><i class="fas fa-edit"></i></button>
                    <button class="btn-icono btn-eliminar" onclick="eliminarTarea(${tarea.id})" title="Eliminar"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;

        // Mandamos la tarjeta a la columna que corresponde
        if (tarea.estado === 'pendiente') zonaPendiente.appendChild(tarjeta);
        if (tarea.estado === 'progreso') zonaProgreso.appendChild(tarjeta);
        if (tarea.estado === 'completada') zonaCompletada.appendChild(tarjeta);
    });
}

// 4. Funciones de las tarjetas
function cambiarEstadoDesdeTarjeta(id, nuevoEstado) {
    const indice = tareas.findIndex(t => t.id === id);
    tareas[indice].estado = nuevoEstado;
    guardarYRenderizar();
}

function eliminarTarea(id) {
    if(confirm('¿Seguro que querés eliminar esta tarea?')) {
        tareas = tareas.filter(t => t.id !== id);
        guardarYRenderizar();
    }
}

function editarTarea(id) {
    const tarea = tareas.find(t => t.id === id);
    inputTitulo.value = tarea.titulo;
    inputDesc.value = tarea.descripcion;
    selectPrio.value = tarea.prioridad;
    inputFecha.value = tarea.fecha;
    selectEstado.value = tarea.estado;
    
    editandoId = id;
    document.getElementById('btn-guardar').innerHTML = '<i class="fas fa-save"></i> Guardar Cambios';
}

// Escuchar al buscador en tiempo real
inputBuscador.addEventListener('input', guardarYRenderizar);

// Iniciar aplicación
guardarYRenderizar();