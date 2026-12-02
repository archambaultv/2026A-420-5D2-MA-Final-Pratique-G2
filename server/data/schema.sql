-- Un plat du jour. sold : le nombre de portions déjà vendues.
CREATE TABLE IF NOT EXISTS dish (
  id       INTEGER PRIMARY KEY,
  name     TEXT    NOT NULL,
  station  TEXT    NOT NULL,
  portions INTEGER NOT NULL,
  sold     INTEGER NOT NULL DEFAULT 0
);
