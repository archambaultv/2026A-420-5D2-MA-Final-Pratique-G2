/**
 * Partie C : la concurrence.
 *
 * Une course ne se produit pas à chaque essai : ces tests lancent dix
 * commandes en même temps (Promise.all) pour la provoquer.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi } from './helpers.js';

describe('Partie C : la concurrence', () => {
  let api;
  let repository;

  before(async () => {
    api = await startApi();
    repository = api.repository;
  });

  after(async () => {
    await api?.close();
  });

  /** Un plat de `portions` portions, dont `sold` sont déjà vendues. */
  function newDish(portions, sold) {
    return repository.createDish({ name: 'Plat de test', station: 'T-1', portions, sold });
  }

  /** Le nombre de portions vendues, relu dans la base. */
  async function soldOf(dish) {
    return (await repository.findDish(dish.id)).sold;
  }

  test('C.1 orderPortion retourne true, puis false quand le plat est épuisé', async () => {
    assert.ok(typeof repository.orderPortion === 'function', 'repository.js doit exporter orderPortion.');
    const dish = await newDish(2, 0);

    assert.equal(await repository.orderPortion(dish.id), true);
    assert.equal(await repository.orderPortion(dish.id), true);
    assert.equal(await repository.orderPortion(dish.id), false);
    assert.equal(await soldOf(dish), 2);
  });

  test('C.2 dix orderPortion en même temps, une seule portion : un seul true', async () => {
    assert.ok(typeof repository.orderPortion === 'function', 'repository.js doit exporter orderPortion.');
    const dish = await newDish(8, 7);

    const results = await Promise.all(
      Array.from({ length: 10 }, () => repository.orderPortion(dish.id)),
    );

    assert.equal(results.filter((ordered) => ordered === true).length, 1);
    assert.equal(results.filter((ordered) => ordered === false).length, 9);
    assert.equal(await soldOf(dish), 8);
  });

  test('C.3 dix POST en même temps, trois portions : trois 201 et sept 409', async () => {
    const dish = await newDish(5, 2);

    const replies = await Promise.all(
      Array.from({ length: 10 }, () => api.request('POST', `/api/dishes/${dish.id}/orders`)),
    );

    const statuses = replies.map((reply) => reply.status);
    assert.equal(statuses.filter((status) => status === 201).length, 3, `Reçu : ${statuses.join(' ')}`);
    assert.equal(statuses.filter((status) => status === 409).length, 7, `Reçu : ${statuses.join(' ')}`);
    assert.equal(await soldOf(dish), 5, "Le plat ne doit jamais dépasser ses portions.");
  });
});
