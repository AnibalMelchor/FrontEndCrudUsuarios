
const URL_FILTRAR_ESTATUS = 'http://localhost:8080/usuarios/filtrar'; 
const URL_LOGIN = 'index.html'; 
const URL_REGISTRO_HTML = 'registro.html'; 
const URL_EDICION_HTML = 'editar.html';
const URL_BASE_USUARIOS = 'http://localhost:8080/usuarios';


// =============================
// 🔹 FUNCIÓN PRINCIPAL DE BÚSQUEDA
// =============================

async function darDeBajaUsuario(loginPk) {
    // 1. Alert de Confirmación
    const confirmado = confirm(`⚠️ ¿Estás seguro de que quieres DAR DE BAJA al usuario con LOGIN: ${loginPk}`);

    if (confirmado) {
        try {
            const res = await fetch(`${URL_BASE_USUARIOS}/${loginPk}`, {
                method: "DELETE" 
            });

            if (res.ok) {
                alert(`✅ Usuario ${loginPk} dado de baja con éxito.`);
                ejecutarBusqueda({ status: 'A' }); 
            } else {
                const errorText = await res.text();
                alert(`❌ Error ${res.status} al dar de baja al usuario ${loginPk}: ${errorText || 'Error desconocido del servidor.'}`);
            }

        } catch (err) {
            console.error("Error de conexión al dar de baja:", err);
            alert("🚨 Error de conexión al servidor. Inténtalo de nuevo.");
        }
    }
}
async function ejecutarBusqueda(filtros = {}) {
    
    if (!filtros.status) {
        filtros.status = 'A';
    }

    try {
        const res = await fetch(URL_FILTRAR_ESTATUS, {
            method: "POST", 
            headers: { 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify(filtros) 
        });

        if (!res.ok) {
            if (res.status === 401) {
                window.location.href = URL_LOGIN;
                return;
            }
            
            const errorText = await res.text();
            throw new Error(errorText || `Error ${res.status} al obtener usuarios.`);
        }

        const data = await res.json();
        
        const usuarios = Array.isArray(data) ? data : data.content; 
        
        mostrarUsuarios(usuarios);

    } catch (err) {
        console.error("Error en la búsqueda:", err);
        alert("Error al cargar los usuarios: " + err.message);
    }
}


// =============================
// 🔹 MOSTRAR USUARIOS EN LA TABLA
// =============================
function mostrarUsuarios(usuarios) {
    const tbody = document.querySelector("#tablaUsuarios tbody");
    tbody.innerHTML = "";
    
    const formatFecha = (isoString) => {
        if (!isoString) return 'N/A';
        const date = new Date(isoString);
        return date.toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };


    usuarios.forEach(usuario => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${usuario.nombre}</td>
            <td>${usuario.login}</td>
            <td>${formatFecha(usuario.fechaalta)}</td>
            <td>${usuario.status}</td> 
            <td></td>
        `;
        
        tbody.appendChild(tr); 
        const tdAcciones = tr.querySelector("td:last-child");
        
        const btnEditar = document.createElement("button");
        btnEditar.textContent = "✏️";
        btnEditar.classList.add("btn", "btn-sm", "btn-info", "me-2"); 
        
        btnEditar.addEventListener("click", () => {
            window.location.href = `${URL_EDICION_HTML}?login=${usuario.login}`;
        });
        
        const btnEliminar = document.createElement("button");
        btnEliminar.textContent = "🗑️";
        btnEliminar.classList.add("btn", "btn-sm", "btn-danger");
        
        btnEliminar.addEventListener("click", () => {
        darDeBajaUsuario(usuario.login); 
        });
        tdAcciones.appendChild(btnEditar);
        tdAcciones.appendChild(btnEliminar);
    });
}


// =============================
// 🔹 MANEJADORES DE EVENTOS
// =============================

document.getElementById('btnStatusActivos').addEventListener('click', () => {
    ejecutarBusqueda({ status: 'A' });
});

document.getElementById('btnStatusInactivos').addEventListener('click', () => {
    ejecutarBusqueda({ status: 'B' });
});

document.getElementById('btnStatusRevocados').addEventListener('click', () => {
    ejecutarBusqueda({ status: 'R' });
});

document.getElementById('btnNuevaUsuario').addEventListener('click', () => {
    window.location.href = URL_REGISTRO_HTML;
});


document.addEventListener('DOMContentLoaded', () => {
    ejecutarBusqueda({ status: 'A' }); 
});