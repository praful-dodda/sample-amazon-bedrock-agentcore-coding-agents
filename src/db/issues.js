const { v4: uuidv4 } = require('uuid');

class IssueRepository {
  constructor(db) {
    this.db = db;
    this.prepareStatements();
  }

  prepareStatements() {
    this.stmtInsert = this.db.prepare(`
      INSERT INTO issues (id, title, description, status, created_at, updated_at)
      VALUES (?, ?, ?, 'open', ?, ?)
    `);

    this.stmtGetById = this.db.prepare(`
      SELECT id, title, description, status, created_at AS createdAt, updated_at AS updatedAt
      FROM issues WHERE id = ?
    `);

    this.stmtListAll = this.db.prepare(`
      SELECT id, title, description, status, created_at AS createdAt, updated_at AS updatedAt
      FROM issues ORDER BY created_at DESC
    `);

    this.stmtListByStatus = this.db.prepare(`
      SELECT id, title, description, status, created_at AS createdAt, updated_at AS updatedAt
      FROM issues WHERE status = ? ORDER BY created_at DESC
    `);

    this.stmtUpdateStatus = this.db.prepare(`
      UPDATE issues SET status = ?, updated_at = ? WHERE id = ?
    `);

    this.stmtCountByStatus = this.db.prepare(`
      SELECT status, COUNT(*) as count FROM issues GROUP BY status
    `);
  }

  create(title, description) {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.stmtInsert.run(id, title, description, now, now);
    return this.stmtGetById.get(id);
  }

  getById(id) {
    return this.stmtGetById.get(id) || null;
  }

  list(statusFilter) {
    if (statusFilter) {
      return this.stmtListByStatus.all(statusFilter);
    }
    return this.stmtListAll.all();
  }

  updateStatus(id, newStatus) {
    const now = new Date().toISOString();
    this.stmtUpdateStatus.run(newStatus, now, id);
    return this.stmtGetById.get(id);
  }

  getSummary() {
    const rows = this.stmtCountByStatus.all();
    const summary = { open: 0, in_progress: 0, done: 0 };
    for (const row of rows) {
      summary[row.status] = row.count;
    }
    return summary;
  }
}

module.exports = { IssueRepository };
