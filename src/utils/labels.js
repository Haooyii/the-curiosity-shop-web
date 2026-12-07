// Textos en español para los enums de la API. La clave es el valor que manda la API.
export const BUILD_TYPES = {
  GUN: 'Arma',
  SPIRIT: 'Espíritu',
  TANK: 'Tanque',
  HYBRID: 'Híbrida',
};

export const BUILD_STATUS = {
  DRAFT: 'Borrador',
  PUBLISHED: 'Publicada',
};

export const HERO_ROLES = {
  FRONTLINE: 'Frontline',
  HARD_CARRY: 'Hard Carry',
  SOFT_CARRY: 'Soft Carry',
  SUPPORT: 'Support',
};

export const ITEM_CATEGORIES = {
  WEAPON: 'Arma',
  VITALITY: 'Vitalidad',
  SPIRIT: 'Espíritu',
};

// Para las clases CSS: HARD_CARRY → hard-carry
export function toCssName(value) {
  return value.toLowerCase().replaceAll('_', '-');
}
