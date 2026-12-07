// El mensaje que se enseña depende del código HTTP y de la operación (docs/api.md, apartado 7).
// El "message" de Spring puede no llegar, así que no se depende de él.

const GENERIC = {
  0: 'No se puede conectar con la API. Comprueba que está arrancada en el puerto 8080.',
  400: 'Hay datos que no son válidos. Revisa el formulario.',
  404: 'Ya no existe: puede que alguien lo haya borrado.',
  409: 'No se puede hacer por un conflicto con otros datos.',
};

// specific: mensajes propios de una operación, por código. Ej.: { 409: 'Ese nombre ya está en uso.' }
export function messageFor(error, specific = {}) {
  return specific[error.status] ?? GENERIC[error.status] ?? 'Algo ha fallado. Inténtalo otra vez.';
}
