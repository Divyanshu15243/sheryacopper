import { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import CTASection from "@/components/home/CTASection";
import ParametersCalculator from "@/components/calculators/ParametersCalculator";
import PipeSizeCalculator from "@/components/calculators/PipeSizeCalculator";
import PressureCalculator from "@/components/calculators/PressureCalculator";
import WeightCalculator from "@/components/calculators/WeightCalculator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CALCULATORS, type CalculatorId } from "@/data/calculatorList";
import qualityInspection from "@/assets/stock/quality-inspection.jpg";
import { usePageMeta } from "@/hooks/use-page-meta";

const PANELS: Record<CalculatorId, () => JSX.Element> = {
  weight: WeightCalculator,
  pressure: PressureCalculator,
  parameters: ParametersCalculator,
  "pipe-size": PipeSizeCalculator,
};

export default function TechnicalCalculators() {
  usePageMeta(
    "Technical Calculators",
    "Free calculators for copper and alloy products: tube, rod and sheet weight, copper tube working pressure, wall thickness and water pipe size.",
  );

  const { tool } = useParams();
  const { key } = useLocation();
  const linked = CALCULATORS.find((c) => c.id === tool)?.id;

  // A footer link opens its calculator, even if it is clicked again after switching tabs here
  const [picked, setPicked] = useState<{ key: string; id: CalculatorId } | null>(null);
  const active = picked?.key === key ? picked.id : (linked ?? "weight");

  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (linked) ref.current?.scrollIntoView();
  }, [key, linked]);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Tools"
        title="Technical Calculators"
        subtitle="Quick calculations for copper and alloy tubes, rods, bars and sheets. Results update as you type."
        bannerImage={qualityInspection}
        imageAlt=""
      />

      <section ref={ref} className="border-b border-beige-line bg-beige py-10 md:py-14" aria-label="Calculators">
        <div className="container-wide">
          <Tabs value={active} onValueChange={(id) => setPicked({ key, id: id as CalculatorId })}>
            <TabsList
              aria-label="Choose a calculator"
              className="grid h-auto w-full grid-cols-2 gap-px rounded-none border border-beige-line bg-beige-line p-0 lg:grid-cols-4"
            >
              {CALCULATORS.map(({ id, name, short, summary, icon: Icon }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className="group min-h-[72px] flex-col items-start gap-2 whitespace-normal rounded-none bg-beige-light p-4 text-left text-ink transition-colors hover:bg-white focus-visible:z-10 data-[state=active]:bg-copper-panel data-[state=active]:text-white data-[state=active]:shadow-none sm:flex-row sm:items-center sm:justify-start sm:gap-4 sm:p-5"
                >
                  <Icon className="h-6 w-6 shrink-0 text-copper-dark group-data-[state=active]:text-white" aria-hidden />
                  <span>
                    <span className="block font-heading text-[14px] font-bold sm:text-[15px]">
                      <span className="sm:hidden">{short}</span>
                      <span className="hidden sm:inline">{name}</span>
                    </span>
                    <span className="mt-0.5 hidden text-[12px] font-normal opacity-90 sm:block">{summary}</span>
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>

            {CALCULATORS.map(({ id }) => {
              const Panel = PANELS[id];
              return (
                // Kept in the page while hidden, so switching tabs doesn't clear what was typed
                <TabsContent
                  key={id}
                  value={id}
                  forceMount
                  className="mt-0 border border-t-0 border-beige-line bg-beige-light data-[state=inactive]:hidden"
                >
                  <Panel />
                </TabsContent>
              );
            })}
          </Tabs>
        </div>
      </section>

      <CTASection />
    </SiteLayout>
  );
}
