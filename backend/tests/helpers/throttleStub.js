import { AdminLoginThrottle } from '../../src/models/AdminLoginThrottle.js';

export function installLoginThrottleStub() {
  const store = new Map();
  const origFindOne = AdminLoginThrottle.findOne;
  const origUpdateOne = AdminLoginThrottle.updateOne;
  const origDeleteOne = AdminLoginThrottle.deleteOne;

  AdminLoginThrottle.findOne = (query) => ({
    lean: async () => store.get(query?.throttleKey) || null,
  });

  AdminLoginThrottle.updateOne = async (filter, update) => {
    const key = filter?.throttleKey;
    const prev = store.get(key) || { throttleKey: key, failedAttempts: 0, lockUntil: null };
    store.set(key, { ...prev, ...(update?.$set || {}) });
    return { modifiedCount: 1, upsertedCount: 1 };
  };

  AdminLoginThrottle.deleteOne = async (filter) => {
    store.delete(filter?.throttleKey);
    return { deletedCount: 1 };
  };

  return {
    store,
    restore() {
      AdminLoginThrottle.findOne = origFindOne;
      AdminLoginThrottle.updateOne = origUpdateOne;
      AdminLoginThrottle.deleteOne = origDeleteOne;
    },
  };
}
