-- Tables for Better Auth. Generated with its getMigrations() helper; keep the names as they are.
CREATE TABLE "user" ("id" text NOT NULL PRIMARY KEY, "name" text NOT NULL, "email" text NOT NULL UNIQUE, "emailVerified" integer NOT NULL, "image" text, "createdAt" date NOT NULL, "updatedAt" date NOT NULL);
CREATE TABLE "session" ("id" text NOT NULL PRIMARY KEY, "expiresAt" date NOT NULL, "token" text NOT NULL UNIQUE, "createdAt" date NOT NULL, "updatedAt" date NOT NULL, "ipAddress" text, "userAgent" text, "userId" text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE);
CREATE TABLE "account" ("id" text NOT NULL PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL, "userId" text NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" date, "refreshTokenExpiresAt" date, "scope" text, "password" text, "createdAt" date NOT NULL, "updatedAt" date NOT NULL);
CREATE TABLE "verification" ("id" text NOT NULL PRIMARY KEY, "identifier" text NOT NULL, "value" text NOT NULL, "expiresAt" date NOT NULL, "createdAt" date NOT NULL, "updatedAt" date NOT NULL);
CREATE INDEX "session_userId_idx" ON "session" ("userId");
CREATE INDEX "account_userId_idx" ON "account" ("userId");
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");

-- What each person saved. Deleting a user removes their rows here too.
CREATE TABLE choices (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  list TEXT NOT NULL CHECK (list IN ('follows', 'stickers', 'reminders')),
  item TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch('subsec') * 1000),
  PRIMARY KEY (user_id, list, item)
) WITHOUT ROWID;

-- One vote per person in each group's poll.
CREATE TABLE votes (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  group_slug TEXT NOT NULL,
  member_id TEXT NOT NULL,
  PRIMARY KEY (user_id, group_slug)
) WITHOUT ROWID;
CREATE INDEX votes_by_member ON votes (group_slug, member_id);
