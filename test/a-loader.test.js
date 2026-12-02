/**
 * Partie A : le loader de la page d'un plat.
 *
 * Ces tests démarrent l'API et le serveur du client, puis lisent le HTML
 * que le serveur envoie, comme le fait Ctrl+U dans le navigateur.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi, startClient } from './helpers.js';

describe('Partie A : le loader', () => {
  let api;
  let client;
  let dish;

  before(
    async () => {
      api = await startApi();
      dish = await api.repository.createDish({
        name: `Plat de test ${Date.now()}`,
        station: 'T-1234',
        portions: 23,
        sold: 17,
      });
      client = await startClient(api.base);
    },
    { timeout: 120_000 },
  );

  after(async () => {
    await client?.close();
    await api?.close();
  });

  test("A.1 le serveur du client appelle l'API donnée par API_URL", async () => {
    api.requests.length = 0;
    await client.page(`/dishes/${dish.id}`);
    assert.ok(
      api.requests.includes(`GET /api/dishes/${dish.id}`),
      "L'API donnée par la variable d'environnement API_URL n'a pas reçu GET /api/dishes/:id.",
    );
  });

  test("A.2 le HTML de la page contient le nom du plat", async () => {
    const { status, html } = await client.page(`/dishes/${dish.id}`);
    assert.equal(status, 200);
    assert.ok(
      html.includes(dish.name),
      "Le nom n'est pas dans le HTML envoyé par le serveur : la page a-t-elle un loader ?",
    );
  });

  test('A.3 le HTML de la page contient le comptoir et les portions', async () => {
    const { html } = await client.page(`/dishes/${dish.id}`);
    assert.ok(html.includes('Comptoir T-1234'), "Le comptoir n'est pas dans le HTML.");
    assert.ok(
      html.includes('17 portions vendues sur 23'),
      'Les portions ne sont pas dans le HTML.',
    );
    assert.ok(!html.includes('Chargement'), 'Le HTML contient encore « Chargement… ».');
  });

  test("A.4 un plat qui n'existe pas répond 404", async () => {
    const { status } = await client.page('/dishes/999999');
    assert.equal(status, 404);
  });
});
