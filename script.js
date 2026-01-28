let taskIdCounter = 0;

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const completedList = document.getElementById('completedList');
const todoCount = document.getElementById('todoCount');
const completedCount = document.getElementById('completedCount');

let draggedElement = null;

/* ========= FASE 1: AÑADIR TAREAS ========= */

// 1. Crear función addTask
function addTask() {
    // Leer el valor de #taskInput
    let text = taskInput.value.trim();

    // Si el valor está vacío, return
    if (text === '') return;

    // Si no, llamar a createTaskElement (aún no implementada), a la que se le pasa text i taskIdCounter++
    // Fijaros que en el mismo momento de pasar taskIdCounter a la función, se incrementa
    const task = createTaskElement(text, taskIdCounter++);

    // Hacer append de la task a #todoList
    todoList.append(task);

    // Resetear el valor de #taskInput
    taskInput.value = '';

    // Llamar a updateCounts
    updateCounts();
}

// 2. Crear el elemento tarea (div.task-item)
function createTaskElement(text, id) {
    // Crear un nuevo div
    let div = document.createElement('div');

    // Añadirle la clase 'task-item'
    div.classList.add('task-item');

    // Poner su atributo 'draggable' a true
    div.draggable = true;

    // poner su dataset.id al valor id (parámetro)
    div.dataset.id = id;

    // Asignarle un contenido HTML
    div.innerHTML = `
        <span class="task-text">${text}</span>
        <button class="delete-btn">Eliminar</button>
    `;

    // TBD: añadir al div los listeners para 'dragstart' y 'dragend' (SE HARÁ EN LA FASE 3)
    div.addEventListener('dragstart', handleDragStart);
    div.addEventListener('dragend', handleDragEnd);

    // Añadir listener a la clase 'delete-btn' para que se elemine el div y se llame a updateCounts
    div.querySelector('.delete-btn').onclick = () => {
        div.remove();
        updateCounts();
    };

    // return div;
    return div;
}

// 3. Asociar a los eventos click en botón y tecla Enter la función addTask
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
});

/* ========= FASE 2: CONTADORES ========= */

// 4. Actualizar contadores de tareas
function updateCounts() {
    // Query de todos los elementos de clase 'task-item' y sacar su longitud
    let todoTasks = todoList.querySelectorAll('.task-item').length;

    // Query de todos los elementos de la clase 'task-item' dentro de #completedList y sacar su longitud
    let completedTasks = completedList.querySelectorAll('.task-item').length;

    // Actualizar valor de contadores
    todoCount.innerHTML = todoTasks;
    completedCount.innerHTML = completedTasks;

    // Comprovar si las listas estan vacías y, en caso afirmativo, canviar los estilos de la lista
    toggleEmpty(todoList, todoTasks);
    toggleEmpty(completedList, completedTasks);
}

function toggleEmpty(list, count) {
    const empty = list.querySelector('.empty-state');
    if (!empty) return;
    empty.style.display = count === 0 ? 'block' : 'none';
}

/* ========= FASE 3: DRAG & DROP ========= */

// 5. Al empezar a arrastrar
function handleDragStart(e) {
    // Apuntar draggedElement al elemento que ha disparado el evento
    draggedElement = e.target;

    // Añadirle la clase 'dragging'
    draggedElement.classList.add('dragging');
}

// 5B. Completar la FASE1, asociar al evento 'drag-start' del div el handler handleDragStart

// 6. Al terminar el arrastre
function handleDragEnd(e) {
    // Quitar al elemento que ha disparado el eventoo la clase 'dragging'
    e.target.classList.remove('dragging');

    // Para todos los elementos de la clase 'task-list, quitar la clase 'drag-over'
    document.querySelectorAll('.task-list').forEach(list => {
        list.classList.remove('drag-over');
    });
}

// 6B. Completar la FASE1, asociar al evento 'drag-end' del div el handler handleDragEnd

// 7. Permitir drop en listas
function handleDragOver(e) {
    // Evitar el comportamiento por defecto al arrastrar sobre las listas
    e.preventDefault();
}

// 8. Entrada y salida visual en listas
function handleDragEnter(e) {
    // Detectar el .task-list más próximo
    const list = e.target.closest('.task-list');

    // Añadir a la lista la clase 'drag-over'
    if (list) list.classList.add('drag-over');
}

function handleDragLeave(e) {
    // Idem que el anterior para quitar la clase 'drag-over'
    const list = e.target.closest('.task-list');
    if (list) list.classList.remove('drag-over');
}

// 9. Soltar tarea en otra lista
function handleDrop(e) {
    // Evitar comportamient por defecto
    e.preventDefault();

    // Detectar el .task-list más próximo
    let list = e.target.closest('.task-list');

    // Si la lista es una tarea
    if (list && draggedElement && draggedElement.parentNode !== list) {
        // Hacer un append del draggedElement a la lista
        list.append(draggedElement);

        // Actualizar contadores
        updateCounts();
    }
}

// 10. Asignar a eventos dragover, dragenter, dragleave y drop de ambas listas los handlers adecuados
[todoList, completedList].forEach(list => {
    list.addEventListener('dragover', handleDragOver);
    list.addEventListener('dragenter', handleDragEnter);
    list.addEventListener('dragleave', handleDragLeave);
    list.addEventListener('drop', handleDrop);
});

/* ========= FASE EXTRA: DROP DE TXT ========= */

// 11. Evitar comportamiento por defecto al arrastrar ficheros sobre el documento
document.addEventListener('dragover', (e) => {
    e.preventDefault();
});

// 12. Evitar drop de ficheros fuera de la lista "Por hacer"
document.addEventListener('drop', (e) => {
    if (!e.target.closest('#todoList')) e.preventDefault();
});

// 13. Permitir drop de ficheros en la lista Por Hacer
todoList.addEventListener('dragover', (e) => {
    e.preventDefault();
});

// 14. Al soltar un fichero en la lista Por Hacer
todoList.addEventListener('drop', (e) => {
    // Evitar comportamiento por defecto
    e.preventDefault();

    // Comprobar si es un fichero
    if (!e.dataTransfer.types.includes('Files')) return;

    // Comprobar si es .txt
    const file = e.dataTransfer.files[0];
    if (!file || !file.name.endsWith('.txt')) return;

    // Crear un FileReader (objeto para trabajar con ficheros de texto)
    const reader = new FileReader();

    // Procesamiento del texto
    reader.onload = () => {
        //Procesar el fichero línea por línea
        const lines = reader.result
            .split('\n')        // split por salto de línea
            .map(l => l.trim())
            .filter(l => l);

        // Por cada línea del fichero, crear una tarea
        lines.forEach(text => {
            const task = createTaskElement(text, taskIdCounter++);
            todoList.append(task);
        });

        // Actualizar contadores
        updateCounts();
    };

    // Leer fichero
    reader.readAsText(file);
});