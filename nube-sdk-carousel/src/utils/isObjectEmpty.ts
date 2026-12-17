export function isObjectEmpty(
  obj: Record<string, unknown>
): boolean {

  return Object.values(obj).every(value => {

    if (Array.isArray(value)) {
      return value.length === 0;
    }

    if (typeof value === "string") {
      return value.trim() === "";
    }

    return !value;
  });
}