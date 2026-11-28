export function indexNumberCandidates(pathValue: string, exactNumber: string | string[] | undefined): string[] {
  // The App Router can provide raw or decoded parameters. The query preserves an
  // exact number containing literal percent sequences when it matches the path.
  if (
    typeof exactNumber === "string" && validNumber(exactNumber) &&
    (exactNumber === pathValue || encodeURIComponent(exactNumber) === pathValue)
  ) return [exactNumber];

  let decoded = pathValue;
  try {
    decoded = decodeURIComponent(pathValue);
  } catch {
    // A decoded index number can contain a standalone percent sign.
  }

  return [...new Set([pathValue.trim(), decoded.trim()])].filter(validNumber);
}

function validNumber(value: string): boolean {
  return value.trim() !== "" && [...value].length <= 64;
}
