// =============================
// 📄 registro.js (Código Final Corregido)
// =============================

// 🔹 CONSTANTES
const URL_REGISTRO = 'http://localhost:8080/usuarios'; 
const URL_DASHBOARD = 'dashboard.html';

// 🔹 LÓGICA DEL FORMULARIO DE REGISTRO
document.addEventListener('DOMContentLoaded', () => {
    
    const formRegistro = document.getElementById('formRegistroUsuario');
    const mensajeElement = document.getElementById('registroMensaje');

    formRegistro.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // 1. Recolección de datos
        const nombre = document.getElementById('regNombre').value.trim();
        const login = document.getElementById('regLogin').value.trim();
        const password = document.getElementById('regPassword').value;
        const clienteVal = document.getElementById('regCliente').value;
        const cliente = clienteVal ? parseFloat(clienteVal) : null; 

        const email = document.getElementById('regEmail').value.trim() || null;
        const fecharevocado = document.getElementById('regFechaRevocado').value || null;
        const fecha_vigencia = document.getElementById('regFechaVigencia').value || null;
        const apellido_paterno = document.getElementById('regApellidoPaterno').value.trim() || null;
        const apellido_materno = document.getElementById('regApellidoMaterno').value.trim() || null;
        const areaVal = document.getElementById('regArea').value;
        const area = areaVal ? parseInt(areaVal, 10) : null; 

        const nuevoUsuario = { 
            nombre, login, password, cliente, email, fecharevocado, fecha_vigencia, 
            apellido_paterno, apellido_materno, area
        };
        
        mensajeElement.className = 'alert d-none'; 
        mensajeElement.textContent = 'Guardando...';
        
        try {
            const res = await fetch(URL_REGISTRO, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nuevoUsuario)
            });

            if (res.ok) {
                let loginUsuario = login;
                let mensajeExito = "Usuario registrado con éxito!";
                const contentLength = res.headers.get('Content-Length');
                
                if (contentLength && parseInt(contentLength) > 0) {
                    try {
                        const usuarioRegistrado = await res.json();
                        loginUsuario = usuarioRegistrado.login || login;
                        mensajeExito = `Usuario ${loginUsuario} registrado con éxito!`;
                    } catch (e) {
                        console.warn("201 Received, but JSON parsing failed (likely empty body). Proceeding with success.", e);
                    }
                }
                
                mensajeElement.className = 'alert alert-success d-block';
                mensajeElement.textContent = `✅ ${mensajeExito} Redirigiendo...`;
                
                setTimeout(() => {
                    window.location.href = URL_DASHBOARD;
                }, 1500);

            } else {
                const rawResponseText = await res.text(); 
                
                mensajeElement.className = 'alert alert-danger d-block';
                
                try {
                    const errorData = JSON.parse(rawResponseText); 
                    
                    if (Array.isArray(errorData)) {
                        let erroresHtml = '<p class="mb-1">❌ **Errores de Validación:**</p><ul>';
                        errorData.forEach(error => {
                            erroresHtml += `<li>**${error.campo}**: ${error.mensaje}</li>`;
                        });
                        erroresHtml += '</ul>';
                        
                        mensajeElement.innerHTML = erroresHtml;
                    } else {
                        mensajeElement.innerHTML = `❌ Error ${res.status}: ${errorData.message || 'Error desconocido'}`;
                    }

                } catch (e) {
                    mensajeElement.innerHTML = `❌ Error ${res.status}: ${rawResponseText || 'El servidor devolvió un error sin mensaje.'}`;
                }
            }

        } catch (error) {
            console.error('Error de conexión:', error);
            mensajeElement.className = 'alert alert-danger d-block';
            mensajeElement.textContent = '🚨 Error de conexión al servidor.';
        }
    });
});