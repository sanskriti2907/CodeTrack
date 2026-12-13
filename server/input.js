export function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status });
}
export function string(value, label, max = 150, optional = false) {
  check(
    typeof value === 'string' && value.length <= max && (optional || value.trim()),
    'Invalid ' + label + '.',
  );
  return value.trim();
}
export function choice(value, options, label) {
  check(options.includes(value), 'Invalid ' + label + '.');
  return value;
}
export function integer(value, min, max, label) {
  check(Number.isSafeInteger(value) && value >= min && value <= max, 'Invalid ' + label + '.');
  return value;
}
export function zone(value) {
  string(value, 'time zone', 80);
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
  } catch {
    check(false, 'Unknown time zone.');
  }
  return value;
}
