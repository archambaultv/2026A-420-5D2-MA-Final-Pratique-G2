/** « 9 portions vendues sur 12 », en une seule chaîne. */
export function portionsLabel(dish) {
  return `${dish.sold} portions vendues sur ${dish.portions}`;
}

/** Vrai s'il ne reste aucune portion. */
export function isSoldOut(dish) {
  return dish.sold >= dish.portions;
}
