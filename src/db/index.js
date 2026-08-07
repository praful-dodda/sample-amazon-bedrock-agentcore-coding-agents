const { createDatabase } = require('./schema');
const { IssueRepository } = require('./issues');
const { CommentRepository } = require('./comments');

let db;
let issueRepo;
let commentRepo;

function initialize() {
  db = createDatabase();
  issueRepo = new IssueRepository(db);
  commentRepo = new CommentRepository(db);
}

function getIssueRepository() {
  if (!issueRepo) initialize();
  return issueRepo;
}

function getCommentRepository() {
  if (!commentRepo) initialize();
  return commentRepo;
}

function close() {
  if (db) db.close();
}

module.exports = { initialize, getIssueRepository, getCommentRepository, close };
