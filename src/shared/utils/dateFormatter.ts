export const toNativeDate = (value: unknown): Date | null => {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const d = new Date(value);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
};
