/**
 * Le crochet qui tient un plat à jour dans le navigateur.
 *
 * Il ouvre une connexion Socket.IO, demande à suivre le plat
 * ('dish:join'), puis applique chaque 'dish:update' reçu. Tant que
 * le serveur ne répond pas à ces événements, la page garde le plat
 * qu'elle avait au départ.
 *
 * Vous n'avez pas à modifier ce fichier.
 */
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

/**
 * Le nombre de portions vendues ne fait que monter : entre deux versions
 * d'un plat, la plus récente est celle qui en compte le plus.
 */
function newest(current, received) {
  return received.sold > current.sold ? received : current;
}

export function useDish(initial) {
  const [dish, setDish] = useState(initial);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Même hôte que la page : io() sans adresse. Le relais de Vite ne laisse
    // passer que le WebSocket.
    const socket = io({ transports: ['websocket'] });

    // 'connect' arrive à la première connexion et à chaque reconnexion : on
    // redit quel plat on suit, et la réponse rattrape ce qu'on a manqué.
    socket.on('connect', () => {
      socket.emit('dish:join', initial.id, (reply) => {
        if (reply.error) return setError(reply.error);
        setDish((current) => newest(current, reply.dish));
      });
    });

    socket.on('dish:update', (received) => {
      setDish((current) => newest(current, received));
    });

    // On quitte la page : on raccroche.
    return () => {
      socket.disconnect();
    };
  }, [initial.id]);

  /** Commande une portion, par HTTP. */
  async function order() {
    const response = await fetch(`/api/dishes/${initial.id}/orders`, { method: 'POST' });
    const body = await response.json();
    if (!response.ok) return setError(body.error);
    setError(null);
    setDish((current) => newest(current, body));
  }

  return { dish, error, order };
}
