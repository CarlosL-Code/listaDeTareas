 // Obtener todos los elementos necesarios del DOM
        const form = document.getElementById('form-tarea');
        const input = document.getElementById('tarea');
        const lista = document.getElementById('lista-tareas-ul');
        const contador = document.getElementById('contador-tareas');
        const barra = document.getElementById('barra-progreso');
        const sonido = document.getElementById('sonido-alarma');
        const recordatorio = document.getElementById('recordatorio');
        const textoRecordatorio = document.getElementById('texto-recordatorio');
        const cerrarRecordatorio = document.getElementById('cerrar-recordatorio');

        let tareas = [];
        let currentAlarmId = null;

        /**
         * Muestra una caja de recordatorio personalizada y reproduce un sonido de alarma.
         * @param {Object} tarea - El objeto de la tarea para mostrar el recordatorio.
         */
        function mostrarRecordatorio(tarea) {
            currentAlarmId = tarea.id;
            textoRecordatorio.textContent = `⏰ ¡Es hora de: ${tarea.texto}!`;
            recordatorio.style.display = "block";
            sonido.play();
            
            // Agregar la clase de alarma al elemento de la lista de tareas
            const li = document.querySelector(`#lista-tareas-ul li[data-id='${tarea.id}']`);
            if (li) li.classList.add('alarma-activa');
        }

        // Cierra el recordatorio y detiene el audio
        if(cerrarRecordatorio) {
            cerrarRecordatorio.addEventListener('click', () => {
                recordatorio.style.display = "none";
                sonido.pause();
                sonido.currentTime = 0;
                
                // Marcar la tarea que activó la alarma como completada
                if (currentAlarmId !== null) {
                    tareas = tareas.map(t => {
                        if (t.id === currentAlarmId) {
                            t.completada = true;
                        }
                        return t;
                    });
                    currentAlarmId = null;
                    renderizarTareas();
                }
            });
        }

        // Agregar una nueva tarea
        if(form) {
            form.addEventListener('submit', e => {
                e.preventDefault();
                const texto = input.value.trim();
                const fecha = document.getElementById('fecha-tarea').value;
                if (texto === '') return;
                tareas.push({ 
                    id: Date.now(), 
                    texto, 
                    fecha: fecha ? new Date(fecha).getTime() : null, 
                    completada: false, 
                    alertaMostrada: false 
                });
                input.value = '';
                document.getElementById('fecha-tarea').value = '';
                renderizarTareas();
            });
        }

        /**
         * Elimina una tarea por su ID.
         * @param {number} id - El ID de la tarea a eliminar.
         */
        function eliminarTarea(id) {
            tareas = tareas.filter(t => t.id !== id);
            renderizarTareas();
        }

        /**
         * Alterna el estado de completada de una tarea por su ID.
         * @param {number} id - El ID de la tarea a alternar.
         */
        function toggleCompletada(id) {
            tareas = tareas.map(t => {
                if (t.id === id) t.completada = !t.completada;
                return t;
            });
            renderizarTareas();
        }

        /**
         * Renderiza las tareas en la interfaz de usuario.
         */
        function renderizarTareas() {
            if (!lista || !contador || !barra) return;
            lista.innerHTML = '';
            tareas.forEach(t => {
                const li = document.createElement('li');
                li.setAttribute('data-id', t.id);
                if (t.completada) li.classList.add('completada');

                const span = document.createElement('span');
                span.classList.add('task-text');
                span.textContent = t.texto;

                const buttonsDiv = document.createElement('div');
                buttonsDiv.classList.add('task-buttons');
                
                const btnCompletar = document.createElement('button');
                btnCompletar.innerHTML = '<i class="fa-solid fa-check"></i>';
                btnCompletar.classList.add('btn-completar');
                btnCompletar.onclick = () => toggleCompletada(t.id);

                const btnEliminar = document.createElement('button');
                btnEliminar.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
                btnEliminar.classList.add('btn-eliminar');
                btnEliminar.onclick = () => eliminarTarea(t.id);

                buttonsDiv.appendChild(btnCompletar);
                buttonsDiv.appendChild(btnEliminar);

                li.appendChild(span);
                li.appendChild(buttonsDiv);
                lista.appendChild(li);
            });

            // Actualizar contador y barra de progreso
            const pendientes = tareas.filter(t => !t.completada).length;
            const total = tareas.length;

            contador.textContent = `Tienes ${pendientes} tarea${pendientes !== 1 ? 's' : ''} pendiente${pendientes !== 1 ? 's' : ''}`;
            barra.style.width = total ? `${((total - pendientes) / total) * 100}%` : '0%';
        }

        // Revisar alarmas cada segundo
        setInterval(() => {
            const ahora = Date.now();
            tareas.forEach(t => {
                if (t.fecha && !t.completada && !t.alertaMostrada) {
                    if (t.fecha <= ahora) {
                        mostrarRecordatorio(t);
                        t.alertaMostrada = true;
                    }
                }
            });
        }, 1000);

        // Tip motivacional
        const tips = [
            "¡Cada pequeño paso cuenta para lograr grandes metas!",
            "Organiza tus tareas y reduce el estrés.",
            "Una tarea completada = un logro ganado.",
            "Planifica hoy, disfruta mañana."
        ];

        /**
         * Cambia la frase motivacional.
         */
        function cambiarTip() {
            const textoTip = document.getElementById('tip-texto');
            if (textoTip) {
                textoTip.textContent = tips[Math.floor(Math.random() * tips.length)];
            }
        }
        setInterval(cambiarTip, 8000);

        // Renderizado inicial
        renderizarTareas();