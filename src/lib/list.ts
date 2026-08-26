// SQLite has no native scalar list type, so comma-separated fields on
// CreatorProfile / Brand are stored as plain strings. These helpers keep the
// (de)serialization in one place.

export function toList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toCsv(values: string[] | string | null | undefined): string {
  if (!values) return "";
  const list = Array.isArray(values) ? values : values.split(",");
  return list
    .map((item) => item.trim())
    .filter(Boolean)
    .join(",");
}
