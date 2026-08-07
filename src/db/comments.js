const { v4: uuidv4 } = require('uuid');

class CommentRepository {
  constructor(db) {
    this.db = db;
    this.prepareStatements();
  }

  prepareStatements() {
    this.stmtInsert = this.db.prepare(`
      INSERT INTO comments (id, issue_id, body, created_at)
      VALUES (?, ?, ?, ?)
    `);

    this.stmtGetById = this.db.prepare(`
      SELECT id, issue_id AS issueId, body, created_at AS createdAt
      FROM comments WHERE id = ?
    `);

    this.stmtListByIssue = this.db.prepare(`
      SELECT id, issue_id AS issueId, body, created_at AS createdAt
      FROM comments WHERE issue_id = ? ORDER BY created_at ASC
    `);
  }

  create(issueId, body) {
    const id = uuidv4();
    const now = new Date().toISOString();
    this.stmtInsert.run(id, issueId, body, now);
    return this.stmtGetById.get(id);
  }

  listByIssue(issueId) {
    return this.stmtListByIssue.all(issueId);
  }
}

module.exports = { CommentRepository };
