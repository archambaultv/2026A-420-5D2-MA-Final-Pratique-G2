import { isSoldOut, portionsLabel } from '../format.js';
import { useDish } from '../useDish.js';

/**
 * Un plat, ses portions et le bouton pour en commander une.
 * `initial` : le plat au moment du rendu. Le crochet useDish le tient
 * ensuite à jour.
 *
 * Vous n'avez pas à modifier ce fichier.
 */
export default function DishCard({ initial }) {
  const { dish, error, order } = useDish(initial);
  const soldOut = isSoldOut(dish);

  return (
    <section className="card dish">
      <h1>{dish.name}</h1>
      <p className="station">{`Comptoir ${dish.station}`}</p>
      <p className={soldOut ? 'portions full' : 'portions'}>{portionsLabel(dish)}</p>
      <button onClick={order} disabled={soldOut}>
        {soldOut ? 'Épuisé' : 'Commander une portion'}
      </button>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
