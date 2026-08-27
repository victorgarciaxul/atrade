import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import Breadcrumb from "@/components/Breadcrumb";
import { allArticlesExtended } from "@/lib/mockData";
import { searchPosts } from "@/lib/wordpress";
import { BASE_PATH } from "@/lib/basePath";
import { Article } from "@/lib/types";

interface Props {
  searchParams: Promise<{ q?: string }>;
}

/** Normaliza a minúsculas y sin tildes, para que "hidrogeno" encuentre "hidrógeno". */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Búsqueda sobre el contenido de ejemplo, para cuando la API de WordPress no responde. */
function searchMock(query: string): Article[] {
  const q = normalize(query);
  return allArticlesExtended.filter((a) =>
    normalize(`${a.title} ${a.excerpt} ${a.body ?? ""}`).includes(q)
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  // WordPress primero; si la API no responde (null), se busca en el contenido de
  // ejemplo. Si responde pero no hay coincidencias ([]), se respeta "sin resultados".
  const wpResults = query ? await searchPosts(query) : [];
  const results = wpResults ?? searchMock(query);

  return (
    <main className="max-w-[1512px] mx-auto px-6 py-10">
      <Breadcrumb crumbs={[{ label: "Inicio", href: "/" }, { label: "Búsqueda" }]} />

      <h1 className="font-brand text-primary text-2xl font-[500] mb-2">Búsqueda</h1>

      {/* Buscador para refinar sin volver al menú */}
      <form action={`${BASE_PATH}/search`} method="get" className="mb-8">
        <div className="flex items-center border border-gray-200 rounded-full px-4 h-[44px] gap-2 max-w-[520px] focus-within:border-green transition-colors duration-200">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#001E78" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Buscar en la revista…"
            aria-label="Buscar en la revista"
            className="bg-transparent text-[15px] text-primary placeholder:text-grey focus:outline-none w-full"
          />
        </div>
      </form>

      {query === "" ? (
        <p className="text-secondary text-[15px]">
          Escribe un término para buscar entre los contenidos de la revista.
        </p>
      ) : results.length === 0 ? (
        <p className="text-secondary text-[15px]">
          No se han encontrado resultados para <span className="font-[600] text-primary">«{query}»</span>.
        </p>
      ) : (
        <>
          <p className="text-secondary text-[15px] mb-8">
            {results.length} {results.length === 1 ? "resultado" : "resultados"} para{" "}
            <span className="font-[600] text-primary">«{query}»</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((article) => (
              <Link key={article.id} href={`/article/${article.slug}`}>
                <ArticleCard article={article} />
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
