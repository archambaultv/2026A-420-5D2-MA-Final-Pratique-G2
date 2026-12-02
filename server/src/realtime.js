/**
 * Le temps réel, avec Socket.IO : greffé au serveur HTTP d'Express (même
 * port, chemin /socket.io).
 *
 * Chaque plat a son salon. Une page qui affiche un plat entre dans
 * son salon, puis reçoit le plat à jour à chaque commande.
 *
 * Les événements :
 *
 *   navigateur → serveur   'dish:join', id, ack   suivre ce plat
 *                                                 ack({ dish }) ou ack({ error })
 *   serveur → navigateur   'dish:update', dish
 *                                                 le plat à jour, à tout son salon
 */
import { Server } from 'socket.io';
import * as repository from './repository.js';

/** Le serveur Socket.IO ; null tant que attachRealtime n'a pas été appelé. */
let io = null;

/** Le nom du salon d'un plat. */
function roomOf(id) {
  return `dish:${id}`;
}

/** Greffe Socket.IO au serveur HTTP. Retourne le serveur Socket.IO. */
export function attachRealtime(server) {
  io = new Server(server);

  io.on('connection', (socket) => {
    // Partie B, question 2
  });

  return io;
}

// Partie B, question 3
