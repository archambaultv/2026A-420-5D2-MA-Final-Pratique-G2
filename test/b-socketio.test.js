/**
 * Partie B : le temps réel.
 *
 * Ces tests ouvrent de vraies connexions Socket.IO, comme le navigateur.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { join, startApi, updatesOf, wait } from './helpers.js';

describe('Partie B : Socket.IO', () => {
  let api;

  before(async () => {
    api = await startApi();
  });

  after(async () => {
    await api?.close();
  });

  /** Un plat neuf, avec des portions disponibles. */
  function newDish() {
    return api.repository.createDish({ name: 'Plat de test', station: 'T-1', portions: 5 });
  }

  test("B.1 'dish:join' répond avec le plat", async () => {
    const dish = await newDish();
    const socket = await api.connect();

    const reply = await join(socket, dish.id);
    assert.deepEqual(reply, { dish });
  });

  test("B.2 'dish:join' refuse un plat qui n'existe pas", async () => {
    const socket = await api.connect();

    const reply = await join(socket, 999999);
    assert.equal(typeof reply.error, 'string', 'La réponse attendue : { error }.');
    assert.equal(reply.dish, undefined);
  });

  test("B.3 'dish:join' refuse un id qui n'est pas un nombre", async () => {
    const socket = await api.connect();

    for (const id of ['abc', null, { id: 1 }]) {
      const reply = await join(socket, id);
      assert.equal(typeof reply.error, 'string', `La réponse attendue pour ${JSON.stringify(id)} : { error }.`);
    }
  });

  test("B.4 une commande envoie 'dish:update' au salon du plat", async () => {
    const dish = await newDish();
    const first = await api.connect();
    const second = await api.connect();
    await join(first, dish.id);
    await join(second, dish.id);
    const firstUpdates = updatesOf(first);
    const secondUpdates = updatesOf(second);

    const { status } = await api.request('POST', `/api/dishes/${dish.id}/orders`);
    assert.equal(status, 201);
    await wait(300);

    const expected = [{ ...dish, sold: 1 }];
    assert.deepEqual(firstUpdates, expected);
    assert.deepEqual(secondUpdates, expected);
  });

  test("B.5 seul le salon du plat reçoit 'dish:update'", async () => {
    const dish = await newDish();
    const other = await newDish();
    const inRoom = await api.connect();
    const inOtherRoom = await api.connect();
    const inNoRoom = await api.connect();
    await join(inRoom, dish.id);
    await join(inOtherRoom, other.id);
    const roomUpdates = updatesOf(inRoom);
    const otherRoomUpdates = updatesOf(inOtherRoom);
    const noRoomUpdates = updatesOf(inNoRoom);

    await api.request('POST', `/api/dishes/${dish.id}/orders`);
    await wait(300);

    assert.equal(roomUpdates.length, 1, "Le salon du plat doit recevoir un 'dish:update'.");
    assert.equal(otherRoomUpdates.length, 0, "Le salon d'un autre plat ne reçoit rien.");
    assert.equal(noRoomUpdates.length, 0, 'Une connexion qui ne suit aucun plat ne reçoit rien.');
  });
});
