import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/page-hero";
import { tenant } from "@/lib/configuration/tenant";
import { articles, getArticle } from "@/lib/mock-data/help";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getArticle((await params).slug)?.title };
}

export default async function Page({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  const related = articles.filter((a) => a.topic === article.topic && a.slug !== article.slug).slice(0, 4);

  return (
    <article className="container-page py-10">
      <Breadcrumbs items={[{ label: "Help Centre", href: "/help" }, { label: article.title }]} />
      <div className="max-w-2xl">
        <h1 className="text-4xl">{article.title}</h1>
        {article.body.map((paragraph) => (
          <p key={paragraph} className="mt-4">
            {paragraph}
          </p>
        ))}
        <p className="mt-8 border-t border-line pt-4 text-sm text-muted">
          Still need help? Email <a href={`mailto:${tenant.support.email}`} className="text-blue underline">{tenant.support.email}</a> ({tenant.support.hours}).
        </p>
        {related.length > 0 && (
          <>
            <h2 className="mt-8 text-2xl">Related articles</h2>
            <ul className="mt-2">
              {related.map((a) => (
                <li key={a.slug}>
                  <Link href={`/help/${a.slug}`} className="inline-flex min-h-8 items-center text-blue hover:underline">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </article>
  );
}
