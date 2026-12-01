/**
 * Evita que la entradilla salga dos veces en la página de un artículo. Muchas
 * noticias de WordPress empiezan el contenido con el mismo texto del campo
 * "Extracto", y si ese campo está vacío WordPress lo rellena con el principio
 * del contenido.
 */

/** Cuántos párrafos iniciales se revisan (puede haber un antetítulo delante). */
const LEADING_BLOCKS = 3;

/** Solo letras y números: ignora mayúsculas, espacios, comillas y puntuación. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

export function dedupeIntro(
  excerpt: string,
  blocks: string[]
): { excerpt: string; blocks: string[] } {
  // Marca que añade WordPress cuando recorta un extracto automático.
  const target = normalize(excerpt.replace(/(\[(…|\.\.\.)\]|…)\s*$/, ""));
  if (!target) return { excerpt, blocks };

  // El párrafo es igual a la entradilla: se muestra solo la entradilla.
  const repeated = blocks
    .slice(0, LEADING_BLOCKS)
    .findIndex((block) => normalize(block) === target);
  if (repeated !== -1) {
    return { excerpt, blocks: blocks.filter((_, i) => i !== repeated) };
  }

  // La entradilla es solo el principio del texto (extracto automático): se
  // oculta la entradilla para no cortar ni perder contenido.
  if (normalize(blocks.join(" ")).startsWith(target)) {
    return { excerpt: "", blocks };
  }

  return { excerpt, blocks };
}
