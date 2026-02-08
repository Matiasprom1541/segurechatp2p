const miID = Math.random().toString(36).substring(7);
let ultimoIdVisto = 0;
let nombreSalaActual = "";

const inputNombre = document.getElementById("nickname");
const btnConectar = document.getElementById("btn-conectar");
const btnEnviar = document.getElementById("btn-enviar");
const inputSala = document.getElementById("idconectar");
const inputTexto = document.getElementById("texto-mensaje");
const contenedor = document.getElementById("mensajes");

btnConectar.addEventListener("click", () => {
    const sala = inputSala.value.trim();
    if (!sala) return alert("Escribe el nombre de la sala");

    fetch('/conectar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: sala })
    })
    .then(res => res.json())
    .then(data => {
        if (data.ok) {
            nombreSalaActual = sala; // Guardamos en qué sala estamos
            inputTexto.disabled = false;
            btnEnviar.disabled = false;
            inputSala.disabled = true;
            inputTexto.placeholder = "Puede comenzar a escribir";
            btnConectar.disabled = true;
            btnConectar.style.background = "green";
            btnConectar.textContent = "Conectado"
            document.getElementById("status-p2p").textContent = "Sala: " + sala;
        }
    });
});

btnEnviar.addEventListener("click", () => {
    const msg = inputTexto.value.trim();
    const nombre = inputNombre.value.trim() || "Anónimo";
    if (!msg) return;

    fetch('/mimensaje', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            texto: msg, 
            autor: miID, 
            nombre: nombre,
            sala: nombreSalaActual // Enviamos la sala actual
        })
    });

    dibujarMensaje("Tú", msg, true);
    inputTexto.value = "";
});

setInterval(() => {
    if (nombreSalaActual) {
        // Pedimos mensajes filtrando por sala
        fetch(`/mensaje?sala=${nombreSalaActual}&ultimoId=${ultimoIdVisto}`)
            .then(res => res.json())
            .then(data => {
                data.msgs.forEach(m => {
                    if (m.id > ultimoIdVisto) ultimoIdVisto = m.id;
                    if (m.autor !== miID) dibujarMensaje(m.nombre, m.texto, false);
                });
            });
    }
}, 1000);

function dibujarMensaje(nombre, texto, esMio) {
    const div = document.createElement("div");
    div.className = esMio ? "msg-mio" : "msg-otro";
    div.innerHTML = `<small>${nombre}</small><span>${texto}</span>`;
    contenedor.appendChild(div);
    contenedor.scrollTop = contenedor.scrollHeight;
}