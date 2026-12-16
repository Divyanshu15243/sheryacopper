import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail, Phone, Send } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import CTASection from "@/components/home/CTASection";
import Reveal from "@/components/site/Reveal";
import { categoryMap, findProduct } from "@/data/products";
import { getScaleConfig } from "@/data/productScale";
import ProductTabs, { type ProductTab } from "@/components/product/ProductTabs";
import SpecScalePreview from "@/components/product/SpecScalePreview";
import { company } from "@/data/company";
import { usePageMeta } from "@/hooks/use-page-meta";

export default function ProductDetail() {
  const { slug, productSlug } = useParams();
  const result = slug && productSlug ? findProduct(slug, productSlug) : null;
  const product = result?.product;
  const category = result?.category;

  // Remembered per product, so every product opens on its overview
  const [openTab, setOpenTab] = useState<{ slug?: string; tab: ProductTab }>({ tab: "overview" });
  const tab = openTab.slug === productSlug ? openTab.tab : "overview";
  const setTab = (next: ProductTab) => setOpenTab({ slug: productSlug, tab: next });

  usePageMeta(
    product ? `${product.name} Manufacturers` : "Product Not Found",
    product?.description?.split("\n\n")[0],
  );

  if (!product || !category) {
    const parent = slug ? categoryMap[slug] : undefined;
    return (
      <SiteLayout>
        <PageHero
          title="Product Not Found"
          breadcrumbs={[
            { label: "Products", to: "/products" },
            ...(parent ? [{ label: parent.title, to: `/products/${parent.slug}` }] : []),
          ]}
        />
        <section className="section bg-white">
          <div className="container-wide">
            <p className="lede">The product you are looking for does not exist or may have moved.</p>
            <Link to={parent ? `/products/${parent.slug}` : "/products"} className="btn btn-dark mt-8">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Back to {parent?.title ?? "Products"}
            </Link>
          </div>
        </section>
      </SiteLayout>
    );
  }

  const paragraphs = (product.description ?? "").split("\n\n").filter(Boolean);
  const specifications = product.specifications ?? [];
  const scale = getScaleConfig(product);
  const related = category.products.filter((p) => p.slug !== product.slug).slice(0, 4);
  const quoteLink = `/contact?product=${encodeURIComponent(product.name)}`;
  const mailLink = `${company.email.href}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}`;

  return (
    <SiteLayout>
      <PageHero
        eyebrow={category.title}
        title={product.name}
        subtitle={paragraphs[0] && paragraphs[0].length < 260 ? paragraphs[0] : undefined}
        breadcrumbs={[
          { label: "Products", to: "/products" },
          { label: category.title, to: `/products/${category.slug}` },
        ]}
        image={product.image} imageFit="contain"
        imageAlt={product.name}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to={quoteLink} className="btn btn-primary">
            <Send className="h-4 w-4" aria-hidden /> Request Quote
          </Link>
          {(scale || specifications.length > 0) && (
            <a
              href={scale ? "#size-range" : "#product-details"}
              onClick={() => !scale && setTab("technical")}
              className="btn btn-outline-light"
            >
              {scale ? "View Size Range" : "View Specifications"}
            </a>
          )}
        </div>
      </PageHero>

      <section className="section bg-white">
        <div className="container-wide grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-8">
            {/* Mobile product image (desktop shows it in the hero) */}
            {product.image && (
              <div className="mb-10 aspect-square max-w-md overflow-hidden border border-line bg-paper lg:hidden">
                <img src={product.image} alt={product.name} width={600} height={600} className="h-full w-full object-cover" />
              </div>
            )}

            <Reveal>
              <ProductTabs
                product={product}
                value={tab}
                onChange={setTab}
                quoteLink={quoteLink}
                hasSizeRange={Boolean(scale)}
              />
            </Reveal>
          </div>

          {/* Enquiry panel */}
          <aside className="lg:col-span-4">
            <div className="border border-line bg-paper lg:sticky lg:top-[calc(var(--header-h)+32px)]">
              <div className="border-b border-line p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-copper-dark">Product Enquiry</p>
                <h2 className="mt-3 text-xl font-bold">Request a quote for {product.name}</h2>
                <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                  To help us respond accurately, include the grade, dimensions, quantity and any applicable standard in your
                  enquiry.
                </p>
                <Link to={quoteLink} className="btn btn-primary mt-6 w-full">
                  <Send className="h-4 w-4" aria-hidden /> Request Quote
                </Link>
              </div>
              <div className="space-y-4 p-6 text-[14px] sm:p-8">
                <a href={company.phone.href} className="flex items-center gap-3 font-semibold text-ink hover:text-copper-dark">
                  <Phone className="h-4 w-4 text-copper-dark" aria-hidden /> {company.phone.display}
                </a>
                <a href={mailLink} className="flex items-center gap-3 break-all font-semibold text-ink hover:text-copper-dark">
                  <Mail className="h-4 w-4 shrink-0 text-copper-dark" aria-hidden /> {company.email.display}
                </a>
                <Link to={`/products/${category.slug}`} className="link-arrow pt-2">
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Back to {category.title}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {scale && (
        <section id="size-range" className="border-y border-beige-line bg-beige py-10 md:py-14" aria-label={`${product.name} size range`}>
          <div className="container-wide">
            <SpecScalePreview key={product.slug} config={scale} title={`${product.name} — Size Range`} />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section border-t border-line bg-paper">
          <div className="container-wide">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-3">{category.title}</p>
                <h2 className="h-section">Related products</h2>
              </div>
              <Link to={`/products/${category.slug}`} className="link-arrow">
                View all {category.products.length} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link to={`/products/${category.slug}/${p.slug}`} className="group block">
                    <div className="aspect-square overflow-hidden border border-line bg-white transition-colors group-hover:border-copper">
                      {p.image && (
                        <img
                          src={p.image}
                          alt={p.name}
                          loading="lazy"
                          width={600}
                          height={600}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <h3 className="mt-3 text-[15px] font-bold leading-snug group-hover:text-copper-dark">{p.name}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CTASection />
    </SiteLayout>
  );
}
