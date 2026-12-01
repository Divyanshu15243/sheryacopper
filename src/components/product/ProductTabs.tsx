import { Link } from "react-router-dom";
import { Send } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProductItem } from "@/data/products";

export type ProductTab = "overview" | "technical" | "applications" | "features";

const TABS: { value: ProductTab; label: string }[] = [
  { value: "overview", label: "Product Overview" },
  { value: "technical", label: "Technical Data" },
  { value: "applications", label: "Applications" },
  { value: "features", label: "Features" },
];

// Every panel stays in the page, only hidden, so search engines can still read all of it
const PANEL = "mt-0 border border-t-0 border-line bg-white p-6 data-[state=inactive]:hidden sm:p-8 lg:p-10";
const HEADING = "text-balance text-2xl font-bold sm:text-3xl";

interface Props {
  product: ProductItem;
  value: ProductTab;
  onChange: (tab: ProductTab) => void;
  quoteLink: string;
  hasSizeRange: boolean;
}

export default function ProductTabs({ product, value, onChange, quoteLink, hasSizeRange }: Props) {
  const paragraphs = (product.description ?? "").split("\n\n").filter(Boolean);
  const specifications = product.specifications ?? [];

  return (
    <Tabs id="product-details" value={value} onValueChange={(v) => onChange(v as ProductTab)}>
      <TabsList
        aria-label={`${product.name} details`}
        className="grid h-auto w-full grid-cols-2 gap-px rounded-none border border-line bg-line p-0 sm:grid-cols-4"
      >
        {TABS.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="relative min-h-[56px] rounded-none bg-paper px-2 py-3 font-heading text-[13px] font-semibold text-ink/75 transition-colors hover:text-copper-dark focus-visible:z-10 data-[state=active]:bg-ink data-[state=active]:text-white data-[state=active]:shadow-[inset_0_-3px_0_hsl(var(--copper))] sm:text-[14px]"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="overview" forceMount className={PANEL}>
        <h2 className={HEADING}>
          {product.name} <span className="text-copper-dark">Manufacturers</span>
        </h2>
        <div className="prose-body mt-6 text-[16px]">
          {paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <p className="mt-8 border-l-2 border-copper bg-paper px-6 py-5 text-[15px] text-ink">
          In addition to this, the products offered to the clients are manufactured as per the predefined industrial
          standards.
        </p>
      </TabsContent>

      <TabsContent value="technical" forceMount className={PANEL}>
        <h2 className={HEADING}>Specifications &amp; Dimensions</h2>
        {specifications.length > 0 ? (
          <div className="mt-6 overflow-x-auto border border-line">
            <table className="w-full text-left text-[14px] sm:text-[15px]">
              <caption className="sr-only">{product.name} specifications</caption>
              <thead className="bg-ink text-white">
                <tr>
                  {["Property", "Value"].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className="px-4 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] sm:px-5"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {specifications.map((spec, i) => (
                  <tr key={spec.label} className={i % 2 === 1 ? "bg-paper" : "bg-white"}>
                    <th scope="row" className="w-1/3 px-4 py-4 font-semibold text-ink sm:px-5">
                      {spec.label}
                    </th>
                    <td className="px-4 py-4 font-mono text-[13px] text-ink sm:px-5 sm:text-[14px]">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <p className="mt-6 max-w-xl text-[16px] leading-[1.75] text-muted-foreground">
              For technical data on {product.name}, send us the grade, size, quantity and standard you need with your
              enquiry.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to={quoteLink} className="btn btn-primary">
                <Send className="h-4 w-4" aria-hidden /> Request Technical Data
              </Link>
              {hasSizeRange && (
                <a href="#size-range" className="btn btn-outline">
                  View Size Range
                </a>
              )}
            </div>
          </>
        )}
      </TabsContent>

      <TabsContent value="applications" forceMount className={PANEL}>
        <h2 className={HEADING}>Applications</h2>
        <BulletList items={product.applications ?? []} marker="bg-ink" />
      </TabsContent>

      <TabsContent value="features" forceMount className={PANEL}>
        <h2 className={HEADING}>Features</h2>
        <BulletList items={product.features ?? []} marker="bg-copper" />
      </TabsContent>
    </Tabs>
  );
}

function BulletList({ items, marker }: { items: string[]; marker: string }) {
  return (
    <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-[16px] text-ink">
          <span className={`mt-2.5 h-1.5 w-1.5 shrink-0 ${marker}`} aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );
}
