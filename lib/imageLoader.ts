import { BASE_PATH } from "./basePath";

/**
 * Loader personalizado para next/image.
 *
 * Bajo basePath, next/image NO añade el prefijo al src automáticamente
 * (a diferencia de next/link): es comportamiento documentado de Next.js, no un
 * bug — hay que añadirlo a mano (ver next.config.ts#Images en la doc oficial).
 * Este loader automatiza ese añadido para no tener que prefijar cada <Image>
 * del código a mano y que el mismo código sirva en la raíz y bajo /impulsa.
 *
 * Nota: al usar un loader personalizado, Next.js no monta el endpoint
 * /_next/image, así que las imágenes se sirven sin redimensionar; es el precio
 * de que funcionen bajo la subruta.
 *
 * Las URLs externas (WordPress, YouTube…) se devuelven tal cual.
 *
 * Si BASE_PATH está vacío (despliegue en la raíz), devuelve la ruta sin tocar.
 */
export default function imageLoader({ src }: { src: string; width: number; quality?: number }): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${BASE_PATH}${src.startsWith("/") ? "" : "/"}${src}`;
}
