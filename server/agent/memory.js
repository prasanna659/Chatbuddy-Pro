export async function initMemoryDB(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS memory_store (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      memory_key TEXT NOT NULL,
      memory_value TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);
}

export async function storeMemory(db, userId, key, value) {
  const existing = await db.get('SELECT * FROM memory_store WHERE user_id = ? AND memory_key = ?', [userId, key]);
  if (existing) {
    await db.run('UPDATE memory_store SET memory_value = ? WHERE id = ?', [value, existing.id]);
  } else {
    await db.run('INSERT INTO memory_store (user_id, memory_key, memory_value) VALUES (?, ?, ?)', [userId, key, value]);
  }
}

export async function recallMemory(db, userId, key) {
  if (key) {
    const row = await db.get('SELECT memory_value FROM memory_store WHERE user_id = ? AND memory_key = ?', [userId, key]);
    return row ? row.memory_value : null;
  } else {
    const rows = await db.all('SELECT memory_key, memory_value FROM memory_store WHERE user_id = ?', [userId]);
    return rows;
  }
}
