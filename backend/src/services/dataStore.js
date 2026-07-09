let database = null;
let mongoClient = null;

const memory = {
  users: [],
  reports: []
};

export async function initStore() {
  if (!process.env.MONGODB_URI) {
    return { mode: "memory" };
  }

  const { MongoClient } = await import("mongodb");
  mongoClient = new MongoClient(process.env.MONGODB_URI);
  await mongoClient.connect();
  database = mongoClient.db(process.env.MONGODB_DB || "venturelens");

  await database.collection("users").createIndex({ email: 1 }, { unique: true });
  await database.collection("reports").createIndex({ userId: 1, createdAt: -1 });

  return { mode: "mongodb" };
}

export function storeMode() {
  return database ? "mongodb" : "memory";
}

export async function findUserByEmail(email) {
  const normalized = normalizeEmail(email);
  if (database) {
    const user = await database.collection("users").findOne({ email: normalized });
    return user ? fromMongo(user) : null;
  }
  return memory.users.find((user) => user.email === normalized) || null;
}

export async function findUserById(id) {
  if (database) {
    const { ObjectId } = await import("mongodb");
    if (!ObjectId.isValid(id)) return null;
    const user = await database.collection("users").findOne({ _id: new ObjectId(id) });
    return user ? fromMongo(user) : null;
  }
  return memory.users.find((user) => user.id === id) || null;
}

export async function createUser({ name, email, passwordHash }) {
  const user = {
    id: makeId("usr"),
    name: String(name).trim(),
    email: normalizeEmail(email),
    passwordHash,
    createdAt: new Date().toISOString()
  };

  if (database) {
    const { id, ...document } = user;
    const result = await database.collection("users").insertOne(document);
    return { ...user, id: result.insertedId.toString() };
  }

  memory.users.push(user);
  return user;
}

export async function saveReport(userId, report) {
  const saved = {
    ...report,
    userId,
    updatedAt: new Date().toISOString()
  };

  if (database) {
    await database.collection("reports").updateOne(
      { id: report.id, userId },
      { $set: saved },
      { upsert: true }
    );
  } else {
    const existingIndex = memory.reports.findIndex((item) => item.id === report.id && item.userId === userId);
    if (existingIndex >= 0) memory.reports[existingIndex] = saved;
    else memory.reports.push(saved);
  }

  return saved;
}

export async function findReportById(id, userId = null) {
  if (database) {
    const query = userId ? { id, userId } : { id };
    return database.collection("reports").findOne(query);
  }
  return memory.reports.find((report) => report.id === id && (!userId || report.userId === userId)) || null;
}

export async function listReports(userId) {
  if (database) {
    return database
      .collection("reports")
      .find({ userId })
      .sort({ createdAt: -1 })
      .project({
        id: 1,
        idea: 1,
        createdAt: 1,
        updatedAt: 1,
        "extracted.industry": 1,
        "scores.validation": 1,
        "scores.novelty": 1,
        "scores.competition": 1
      })
      .toArray();
  }

  return memory.reports
    .filter((report) => report.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((report) => ({
      id: report.id,
      idea: report.idea,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
      extracted: { industry: report.extracted.industry },
      scores: report.scores
    }));
}

export async function closeStore() {
  if (mongoClient) await mongoClient.close();
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function fromMongo(document) {
  return {
    ...document,
    id: document._id.toString()
  };
}

function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
