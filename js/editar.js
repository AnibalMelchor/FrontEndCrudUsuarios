// =============================
// 📄 editar.js (Código Final Limpio y Seguro)
// =============================

// 🔹 CONSTANTES
const URL_BASE_USUARIOS = 'http://localhost:8080/usuarios';
const URL_DASHBOARD = 'dashboard.html';

// Variable global para almacenar el login (PK) obtenido de la URL
let usuarioLoginPk = null; 

// 🔹 FUNCIONES AUXILIARES
const toIsoDate = (dateData) => {
    if (!dateData) return '';
    if (Array.isArray(dateData)) {
        const [year, month, day] = dateData;
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
    return dateData.substring(0, 10); 
};


/**
 * Carga los datos del usuario usando el LOGIN.
 * @param {string} loginPk - El login (clave primaria) del usuario a cargar.
 */
async function cargarDatosUsuario(loginPk) {
    const mensajeElement = document.getElementById('edicionMensaje');
    mensajeElement.className = 'alert alert-info d-block';
    
    // 1. Mostrar el login en el título para referencia
    document.getElementById('displayLogin').textContent = loginPk;

    mensajeElement.textContent = `Cargando datos para Login: ${loginPk}...`;
    
    try {
        // GET: Usar el login de la URL en el path
        const res = await fetch(`${URL_BASE_USUARIOS}/${loginPk}`, {
            method: 'GET'
        });

        if (!res.ok) {
            throw new Error(`Error ${res.status} al obtener los datos del usuario.`);
        }

        const usuario = await res.json();
        
        // 2. Precargar campos (¡sin tocar el login!)
        document.getElementById('editNombre').value = usuario.nombre || '';
        document.getElementById('editStatus').value = usuario.status || 'A';
        document.getElementById('editCliente').value = usuario.cliente || '';
        document.getElementById('editEmail').value = usuario.email || '';
        document.getElementById('editIntentos').value = usuario.intentos || '';
        document.getElementById('editNoAcceso').value = usuario.no_acceso || '';
        document.getElementById('editArea').value = usuario.area || '';
        document.getElementById('editApellidoPaterno').value = usuario.apellido_paterno || '';
        document.getElementById('editApellidoMaterno').value = usuario.apellido_materno || '';
        
        // Manejo especial para campos de fecha
        document.getElementById('editFechaVigencia').value = toIsoDate(usuario.fecha_vigencia);
        document.getElementById('editFechaRevocado').value = toIsoDate(usuario.fecharevocado);
        
        // Limpiar el mensaje de carga
        mensajeElement.className = 'alert d-none'; 

    } catch (error) {
        console.error("Error al cargar datos:", error);
        mensajeElement.textContent = "Error al cargar datos: " + error.message;
        mensajeElement.className = 'alert alert-danger d-block';
    }
}


/**
 * Maneja el envío del formulario de actualización (PUT).
 */
async function handleUpdateSubmit(e) {
    e.preventDefault();
    
    // 1. Obtener el login de la variable global (obtenida de la URL)
    if (!usuarioLoginPk) {
        document.getElementById('edicionMensaje').className = 'alert alert-danger d-block';
        document.getElementById('edicionMensaje').textContent = 'Error: No se ha podido identificar el usuario (login PK perdido).';
        return;
    }
    
    const mensajeElement = document.getElementById('edicionMensaje');
    mensajeElement.className = 'alert alert-info d-block';
    mensajeElement.textContent = 'Enviando cambios...';
    

    // 2. Recolección de datos (solo los campos modificables)
    const datosActualizacion = {
        nombre: document.getElementById('editNombre').value,
        status: document.getElementById('editStatus').value.charAt(0),
        
        
        // Conversión a tipo de dato correcto
        cliente: document.getElementById('editCliente').value ? parseFloat(document.getElementById('editCliente').value) : null,
        intentos: document.getElementById('editIntentos').value ? parseFloat(document.getElementById('editIntentos').value) : null,
        no_acceso: document.getElementById('editNoAcceso').value ? parseInt(document.getElementById('editNoAcceso').value) : null,
        area: document.getElementById('editArea').value ? parseInt(document.getElementById('editArea').value) : null,
        
        // Opcionales
        password: document.getElementById('editPassword').value || null,
        email: document.getElementById('editEmail').value || null,
        fecharevocado: document.getElementById('editFechaRevocado').value || null,
        fecha_vigencia: document.getElementById('editFechaVigencia').value || null,
        apellido_paterno: document.getElementById('editApellidoPaterno').value || null,
        apellido_materno: document.getElementById('editApellidoMaterno').value || null,
    };
    
    // Limpieza de datos
    if (datosActualizacion.password === null) {
        delete datosActualizacion.password; 
    }

    try {
        // 3. PUT: Usamos el login (PK) en la URL para identificar el recurso
        const res = await fetch(`${URL_BASE_USUARIOS}/${usuarioLoginPk}`, { 
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosActualizacion)
        });

        if (res.ok) {
            mensajeElement.className = 'alert alert-success d-block';
            mensajeElement.textContent = '✅ ¡Usuario actualizado con éxito! Redirigiendo...';
            
            setTimeout(() => {
                window.location.href = URL_DASHBOARD; 
            }, 1000);
            
        } else {
            // Manejo de errores
            const rawResponseText = await res.text();
            // ... (Lógica para parsear y mostrar errores) ...
            
            mensajeElement.className = 'alert alert-danger d-block';
            try {
                const errorData = JSON.parse(rawResponseText);
                // Aquí podrías agregar lógica para mostrar errores de validación
                mensajeElement.innerHTML = `❌ Error ${res.status}: ${errorData.message || 'Error desconocido'}`;
            } catch (e) {
                mensajeElement.innerHTML = `❌ Error ${res.status}: ${rawResponseText || 'El servidor devolvió un error sin mensaje.'}`;
            }
        }

    } catch (error) {
        console.error('Error al actualizar:', error);
        mensajeElement.className = 'alert alert-danger d-block';
        mensajeElement.textContent = '🚨 Error de conexión al servidor al intentar actualizar.';
    }
}


// 🔹 INICIO: Obtener LOGIN (PK) de la URL
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const userLogin = params.get('login'); 

    if (userLogin) {
        // Guardamos el login en la variable global para usarlo en la actualización
        usuarioLoginPk = userLogin; 
        cargarDatosUsuario(userLogin);
    } else {
        document.getElementById('edicionMensaje').className = 'alert alert-danger d-block';
        document.getElementById('edicionMensaje').textContent = 'Error: No se encontró el LOGIN del usuario en la URL para editar.';
        document.getElementById('displayLogin').textContent = 'Error de Carga';
    }
    
    document.getElementById('formEdicionUsuario').addEventListener('submit', handleUpdateSubmit);
});