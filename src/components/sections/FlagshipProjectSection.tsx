import { Container } from "@/components/ui/Container";
import { FlagshipResidencesTrack } from "@/components/sections/FlagshipResidencesTrack";
import { getMergedFlagshipResidences } from "@/lib/cms/projects";

export async function FlagshipProjectSection() {
  const residences = await getMergedFlagshipResidences();

  return (
    <section
      id="flagship"
      aria-labelledby="flagship-heading"
      className="border-t border-[#E5DED2] bg-[#FAF8F3] py-5 md:py-6 lg:py-8"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5DED2] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#B79A6B]">
              01 &mdash; Flagship Projects &amp; Developments
            </p>
            <h2
              id="flagship-heading"
              className="mt-2 font-editorial text-3xl font-normal tracking-[-0.01em] text-[#292B29] sm:text-4xl lg:text-5xl"
            >
              Flagship Projects &amp; Developments
            </h2>
          </div>

          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#777168]">
            {residences.length} Featured Projects
          </p>
        </div>

        <FlagshipResidencesTrack residences={residences} />
      </Container>
    </section>
  );
}
