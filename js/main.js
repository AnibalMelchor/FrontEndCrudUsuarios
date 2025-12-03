async function login(e) {
    e.preventDefault();
    
    const usuario = document.getElementById('usuario').value; 
    const contrasenia = document.getElementById('contrasena').value;
    const mensajeError = document.getElementById('mensajeError'); 

    try {
        const res = await fetch('http://localhost:8080/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login: usuario, password: contrasenia }) 
        });

        if (res.ok) {
            alert("Inicio de sesión exitoso");
            window.location.href = 'dashboard.html';
        
        } else {
            const errorText = await res.text();
            if (res.status === 409) {
                alert(errorText);
                
            } else if (res.status === 404) {
                alert(errorText); 
                
            }
        }
    } catch (err) {
        console.error('Error de red o de proceso:', err);
        mostrarModalMensajeCompra("Error", "No se pudo conectar con el servidor.");
    } 
}

document.getElementById('loginForm').addEventListener('submit', login);