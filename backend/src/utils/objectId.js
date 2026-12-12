const STRICT_OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function isStrictObjectId(value) {
  return typeof value === 'string' && STRICT_OBJECT_ID_REGEX.test(value);
}
