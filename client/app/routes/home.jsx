import { Link, useLoaderData } from 'react-router';
import { API_URL } from '../api-url.js';
import { isSoldOut, portionsLabel } from '../format.js';

/**
 * Le loader s'exécute sur le serveur du client, avant le rendu : le HTML
 * arrive avec la liste des plats.
 */
export async function loader() {
  const response = await fetch(`${API_URL}/api/dishes`);
  if (!response.ok) throw new Error('L’API ne répond pas.');
  return response.json();
}

/** La liste des plats. */
export default function Home() {
  const dishes = useLoaderData();

  return (
    <main className="screen">
      <h1>Les plats</h1>
      <ul className="dishes">
        {dishes.map((dish) => (
          <li key={dish.id} className="card">
            <Link to={`/dishes/${dish.id}`}>{dish.name}</Link>
            <span className="station">{dish.station}</span>
            <span className={isSoldOut(dish) ? 'portions full' : 'portions'}>{portionsLabel(dish)}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
