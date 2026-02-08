const express = require('express');
const hyperswarm = require('hyperswarm');
const b4a = require('b4a');
const crypto = require('crypto');
const app = express();

app.use(express.json());
app.use(express.static(__dirname));

// Estructuras para separar los datos por sala
let salas = {}; // { "nombre_sala": { tubos: [], historial: [] } }

app.post('/conectar', (req, res) => {
    const salaID = req.body.texto;
    if (!salaID) return res.status(400).json({ ok: false });

    // Si la sala no existe en el servidor, la creamos
    if (!salas[salaID]) {
        console.log(`>> Creando sala nueva: ${salaID}`);
        salas[salaID] = { tubos: [], historial: [] };

        const swarm = new hyperswarm();
        const topic = crypto.createHash('sha256').update(salaID).digest();
        swarm.join(topic, { client: true, server: true });

        swarm.on('connection', (conn) => {
            salas[salaID].tubos.push(conn);
            
            conn.on('data', data => {
                try {
                    const obj = JSON.parse(b4a.toString(data));
                    // Evitar duplicados dentro de la misma sala
                    if (!salas[salaID].historial.some(m => m.id === obj.id)) {
                        salas[salaID].historial.push(obj);
                    }
                } catch (e) { console.error("Error procesando dato P2P"); }
            });

            conn.on('error', () => {
                salas[salaID].tubos = salas[salaID].tubos.filter(t => t !== conn);
            });
        });
    }

    res.json({ ok: true });
});

app.get('/mensaje', (req, res) => {
    const salaID = req.query.sala;
    const ultimoId = parseFloat(req.query.ultimoId) || 0;

    if (!salas[salaID]) return res.json({ msgs: [] });

    const nuevos = salas[salaID].historial.filter(m => m.id > ultimoId);
    res.json({ msgs: nuevos });
});

app.post('/mimensaje', (req, res) => {
    const { texto, autor, nombre, sala: salaID } = req.body;
    
    if (!salas[salaID]) return res.status(404).json({ error: "Sala no existe" });

    const paquete = { id: Date.now() + Math.random(), texto, autor, nombre };
    
    // Guardar en el historial de ESTA sala
    salas[salaID].historial.push(paquete);
    
    // Enviar solo a los miembros de ESTA sala
    salas[salaID].tubos.forEach(t => t.write(JSON.stringify(paquete)));
    
    res.json({ ok: true });
});

app.listen(3000, '0.0.0.0', () => {
    console.log("🚀 Servidor abierto al mundo en el puerto 3000");
});