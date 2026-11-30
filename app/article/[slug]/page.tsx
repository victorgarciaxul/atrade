import { notFound } from "next/navigation";
import ArticleView from "@/components/ArticleView";
import { allArticlesExtended } from "@/lib/mockData";
import { getPostBySlug, getRelatedPosts } from "@/lib/wordpress";
import { Article } from "@/lib/types";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  /* ── Busca el artículo: primero en WordPress, si no responde o no existe cae al mock ── */
  const wpArticle = await getPostBySlug(slug);
  const article: Article | undefined = wpArticle ?? allArticlesExtended.find((a) => a.slug === slug);
  if (!article) notFound();

  let sidebarItems: Article[];
  let latest: Article[];

  if (wpArticle) {
    ({ sidebarItems, latest } = await getRelatedPosts(wpArticle));
  } else {
    const relatedArticles = allArticlesExtended
      .filter((a) => a.id !== article.id && a.category === article.category)
      .slice(0, 4);

    // Si no hay suficientes del mismo tema, rellena con recientes
    sidebarItems =
      relatedArticles.length >= 4
        ? relatedArticles
        : [
            ...relatedArticles,
            ...allArticlesExtended
              .filter((a) => a.id !== article.id && !relatedArticles.includes(a))
              .slice(0, 4 - relatedArticles.length),
          ];

    // "Más artículos": solo contenido real (allArticlesExtended), excluyendo el actual y ya mostrados en la sidebar
    const usedIds = new Set([article.id, ...sidebarItems.map((a) => a.id)]);
    latest = allArticlesExtended.filter((a) => !usedIds.has(a.id)).slice(0, 4);
  }

  return <ArticleView article={article} sidebarItems={sidebarItems} latest={latest} />;
}
