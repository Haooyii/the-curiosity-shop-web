// Las mismas reglas que comprueba la API al guardar una build (BuildService.validate).
// Se comprueban antes de enviar para avisar junto al campo sin esperar al 400.

export const TITLE_MIN = 3;
export const TITLE_MAX = 80;
export const SECTION_NAME_MAX = 40;
export const DESCRIPTION_MAX = 1000;
export const MAX_CUSTOM_SECTIONS = 5;

// Devuelve { title, heroId, type, sections: { índice: mensaje } }. Sin errores: objeto vacío.
export function validateBuild(build) {
  const errors = {};
  const title = build.title.trim();
  if (title.length < TITLE_MIN || title.length > TITLE_MAX) {
    errors.title = `El título tiene que tener entre ${TITLE_MIN} y ${TITLE_MAX} caracteres.`;
  }
  if (!build.heroId) errors.heroId = 'Elige un héroe.';
  if (!build.type) errors.type = 'Elige un tipo.';

  const sectionErrors = {};
  const customNames = new Map();   // nombre en minúsculas → índice de la primera que lo usa
  const mainItems = new Map();     // objeto → nombre de la sección principal donde ya está

  build.sections.forEach((section, index) => {
    const name = section.name.trim();
    if (name.length < 1 || name.length > SECTION_NAME_MAX) {
      sectionErrors[index] = `El nombre tiene que tener entre 1 y ${SECTION_NAME_MAX} caracteres.`;
    } else if (section.description.length > DESCRIPTION_MAX) {
      sectionErrors[index] = `La descripción pasa de ${DESCRIPTION_MAX} caracteres.`;
    } else if (section.kind === 'CUSTOM') {
      const key = name.toLowerCase();
      if (customNames.has(key)) sectionErrors[index] = 'Ya hay otra sección propia con ese nombre.';
      customNames.set(key, index);
    }
    if (section.kind !== 'CUSTOM') {
      section.itemIds.forEach((itemId) => {
        if (mainItems.has(itemId) && !sectionErrors[index]) {
          sectionErrors[index] = `Un objeto ya está en «${mainItems.get(itemId)}»: no puede estar en dos de Early, Mid y Late.`;
        }
        mainItems.set(itemId, name);
      });
    }
  });

  if (Object.keys(sectionErrors).length > 0) errors.sections = sectionErrors;
  return errors;
}
