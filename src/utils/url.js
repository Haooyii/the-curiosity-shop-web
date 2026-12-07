// Lee un parámetro numérico de la dirección: heroe.html?id=3 → 3. Si no hay o no es un número, null.
export function getNumberParam(name) {
  const value = new URLSearchParams(window.location.search).get(name);
  const number = Number(value);
  return value !== null && Number.isInteger(number) && number > 0 ? number : null;
}

export function getTextParam(name) {
  return new URLSearchParams(window.location.search).get(name) ?? '';
}
