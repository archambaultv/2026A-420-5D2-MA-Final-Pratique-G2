/** `npm run reset` : remet les quatre plats initiaux. */
import { resetDatabase } from './db.js';

resetDatabase();
console.log('Les plats initiaux sont de retour.');
