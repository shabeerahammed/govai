import { isDbConnected } from '../config/db.js';
import { LogModel } from '../models/Log.js';
import { memoryStore } from '../utils/memoryStore.js';

export const createLog = async (payload) => {
  if (isDbConnected()) {
    return LogModel.create(payload);
  }
  return memoryStore.insertLog(payload);
};

export const listLogs = async (limit = 50) => {
  if (isDbConnected()) {
    return LogModel.find().sort({ createdAt: -1 }).limit(limit).lean();
  }
  return memoryStore.listLogs(limit);
};
