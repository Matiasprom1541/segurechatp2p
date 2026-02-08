#!/bin/bash

echo "?? Iniciando servidor Node.js..."
# Inicia el servidor en segundo plano (&)
node server.js &

# Guarda el ID del proceso de node para cerrarlo después
NODE_PID=$!

# Espera 5 segundos a que el servidor levante
sleep 5

echo "?? Abriendo túnel LocalTunnel..."
# Inicia localtunnel
npx localtunnel --port 3000 --subdomain segure-chat-p2p

# Al cerrar localtunnel (Ctrl+C), se cierra también el proceso de node
kill $NODE_PID