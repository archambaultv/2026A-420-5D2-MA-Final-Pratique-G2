/**
 * Tout le SQL de l'application. Les valeurs passent toujours par des
 * paramètres ($1, $2, etc.), jamais par une chaîne construite.
 *
 * Un plat : { id, name, station, portions, sold }.
 */
import { pool } from './db.js';

/** Tous les plats. */
export async function listDishes() {
  const { rows } = await pool.query(
    'SELECT id, name, station, portions, sold FROM dish ORDER BY id',
  );
  return rows;
}

/** Un plat, ou null s'il n'existe pas. */
export async function findDish(id) {
  if (!Number.isInteger(id)) return null;
  const { rows } = await pool.query(
    'SELECT id, name, station, portions, sold FROM dish WHERE id = $1',
    [id],
  );
  return rows[0] ?? null;
}

/** Crée un plat et le retourne. Sert aux tests. */
export async function createDish({ name, station, portions, sold = 0 }) {
  const { rows } = await pool.query(
    `INSERT INTO dish (name, station, portions, sold)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, station, portions, sold`,
    [name, station, portions, sold],
  );
  return rows[0];
}

/** Inscrit le nombre de portions vendues d'un plat. */
export async function setSold(id, sold) {
  await pool.query('UPDATE dish SET sold = $2 WHERE id = $1', [id, sold]);
}

// Partie C
