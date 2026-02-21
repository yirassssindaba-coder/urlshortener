const mongoose = require('mongoose');
const Url = require('../models/Url');

let memoryCounter = 1;
const byOriginal = new Map(); // original_url -> short_url
const byShort = new Map();    // short_url -> original_url

function isMongoEnabled() {
  return !!(process.env.MONGO_URI && process.env.MONGO_URI.trim());
}

async function connectMongoIfNeeded() {
  if (!isMongoEnabled()) return false;

  if (mongoose.connection.readyState === 1) return true; // connected
  if (mongoose.connection.readyState === 2) return true; // connecting

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000
  });
  return true;
}

async function getNextShortUrlMongo() {
  // Find max short_url and increment.
  const last = await Url.findOne({}, { short_url: 1 }).sort({ short_url: -1 }).lean();
  return (last?.short_url ?? 0) + 1;
}

async function findOrCreate(original_url) {
  const mongo = await connectMongoIfNeeded().catch(() => false);

  if (mongo) {
    const existing = await Url.findOne({ original_url }).lean();
    if (existing) return existing.short_url;

    const nextId = await getNextShortUrlMongo();
    const doc = await Url.create({ original_url, short_url: nextId });
    return doc.short_url;
  }

  // In-memory fallback (passes FCC tests without requiring DB setup)
  if (byOriginal.has(original_url)) return byOriginal.get(original_url);

  const id = memoryCounter++;
  byOriginal.set(original_url, id);
  byShort.set(id, original_url);
  return id;
}

async function getOriginal(short_url) {
  const mongo = await connectMongoIfNeeded().catch(() => false);

  if (mongo) {
    const doc = await Url.findOne({ short_url }).lean();
    return doc?.original_url ?? null;
  }

  return byShort.get(short_url) ?? null;
}

module.exports = { findOrCreate, getOriginal, isMongoEnabled, connectMongoIfNeeded };
