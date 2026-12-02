/**
 * L'API des plats (Express).
 *
 *   GET  /api/dishes              200 [plat, ...]
 *   GET  /api/dishes/:id          200 plat
 *                                 404 { error }
 *   POST /api/dishes/:id/orders   commande une portion
 *                                 201 plat (à jour)
 *                                 404 { error }
 *                                 409 { error } : le plat est épuisé
 *
 * Un plat : { id, name, station, portions, sold }.
 */
import express from 'express';
import * as repository from './repository.js';

export const app = express();
app.use(express.json());

app.get('/api/dishes', async (req, res) => {
  res.json(await repository.listDishes());
});

app.get('/api/dishes/:id', async (req, res) => {
  const dish = await repository.findDish(Number(req.params.id));
  if (!dish) return res.status(404).json({ error: 'Plat introuvable.' });
  res.json(dish);
});

app.post('/api/dishes/:id/orders', async (req, res) => {
  const dish = await repository.findDish(Number(req.params.id));
  if (!dish) return res.status(404).json({ error: 'Plat introuvable.' });

  if (dish.sold >= dish.portions) {
    return res.status(409).json({ error: 'Ce plat est épuisé.' });
  }
  await repository.setSold(dish.id, dish.sold + 1);

  res.status(201).json(await repository.findDish(dish.id));
});

// Une erreur inattendue : 500, en JSON comme le reste de l'API.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur du serveur.' });
});
