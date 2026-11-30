import type { Metadata } from "next";
import ArticleView from "@/components/ArticleView";
import { getPreviewPost, getRelatedPosts } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Vista previa — Andalucía TRADE",
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ id?: string; exp?: string; sig?: string }>;
}

/**
 * Vista previa de borradores. Se llega desde el botón "Vista previa" de
 * WordPress con un enlace firmado y con caducidad (ver
 * wordpress/mu-plugins/atrade-preview.php).
 */
export default async function PreviewPage({ searchParams }: Props) {
  const { id = "", exp = "", sig = "" } = await searchParams;
  const article = await getPreviewPost(id, exp, sig);

  if (!article) {
    return (
      <div className="max-w-[640px] mx-auto px-6 py-24 text-center">
        <h1 className="font-brand text-primary text-2xl font-[500] mb-4">
          No se puede mostrar la vista previa
        </h1>
        <p className="text-secondary text-[15px] leading-relaxed">
          El enlace no es válido o ha caducado. Vuelve a WordPress y pulsa de nuevo
          «Vista previa».
        </p>
      </div>
    );
  }

  const { sidebarItems, latest } = await getRelatedPosts(article);

  return (
    <>
      <p className="bg-badge text-primary text-center text-sm font-[500] py-2 px-4">
        Vista previa — este contenido puede no estar publicado
      </p>
      <ArticleView article={article} sidebarItems={sidebarItems} latest={latest} />
    </>
  );
}
