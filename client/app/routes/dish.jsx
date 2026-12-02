import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import DishCard from '../components/DishCard.jsx';

/**
 * La page d'un plat.
 *
 * Partie A
 */
export default function Dish() {
  const { id } = useParams();
  const [dish, setDish] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      const response = await fetch(`/api/dishes/${id}`);
      if (!response.ok) return setError('Plat introuvable.');
      setDish(await response.json());
    }
    load();
  }, [id]);

  if (error) {
    return (
      <main className="screen">
        <p className="error">{error}</p>
      </main>
    );
  }
  if (!dish) {
    return (
      <main className="screen">
        <p>Chargement…</p>
      </main>
    );
  }

  return (
    <main className="screen">
      <DishCard key={dish.id} initial={dish} />
    </main>
  );
}
