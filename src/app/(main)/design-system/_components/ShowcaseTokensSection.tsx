import {
  SHOWCASE_CONTROL_HEIGHTS,
  SHOWCASE_RADII,
  SHOWCASE_TYPE_SCALE,
} from '@/app/(main)/design-system/constants';
import { ShowcaseSection } from '@/app/(main)/design-system/_components/ShowcaseSection';
import { ShowcaseSpecimen } from '@/app/(main)/design-system/_components/ShowcaseSpecimen';

/**
 * The token layer as rendered output rather than a swatch table: the type scale in
 * its own register, the four radii at the size that makes roundness legible, and
 * the three control heights measured as boxes.
 *
 * Colour is deliberately absent — `design-system/index.html` §01 and §02 own the
 * palette and its measured contrast, and a second hand-kept colour table in the app
 * would drift from `@theme` the first time a token moved.
 */
export const ShowcaseTokensSection = () => (
  <ShowcaseSection
    id="tokens"
    index="03"
    title="Type, radius and control height"
    description="The geometry of the system, rendered. Colour and contrast live in design-system/index.html, which is generated from @theme and fails its test when stale — a second copy here would drift."
  >
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <ShowcaseSpecimen label="Type scale" note="five steps plus what Tailwind already owns">
        <dl className="space-y-2">
          {SHOWCASE_TYPE_SCALE.map((step) => (
            <div key={step.token} className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-0">
              <dt className={step.className}>
                <span className="font-semibold text-ink">Cinema &amp; series</span>
              </dt>
              <dd className="shrink-0 text-right font-mono text-micro text-ink-subtle">
                {step.token} · {step.size}
              </dd>
            </div>
          ))}
        </dl>
      </ShowcaseSpecimen>

      <div className="min-w-0 space-y-4">
        <ShowcaseSpecimen label="Radius" note="four steps, four jobs">
          <div className="grid grid-cols-4 gap-2">
            {SHOWCASE_RADII.map((radius) => (
              <div key={radius.token} className="space-y-1.5 text-center">
                <div
                  className={`flex h-16 items-center justify-center border border-line bg-surface-raised text-micro text-ink-subtle ${radius.className}`}
                >
                  {radius.size}
                </div>
                <p className="font-mono text-micro text-ink-subtle">{radius.className}</p>
              </div>
            ))}
          </div>
        </ShowcaseSpecimen>

        <ShowcaseSpecimen label="Control height" note="the size-control tokens, as boxes">
          <div className="flex flex-wrap items-end gap-2">
            {SHOWCASE_CONTROL_HEIGHTS.map((height) => (
              <div key={height.token} className="min-w-0 flex-1 basis-20 space-y-1.5 text-center">
                <div
                  className={`flex w-full items-center justify-center rounded-control border border-line-control bg-surface-sunken text-micro text-ink-subtle ${height.className}`}
                >
                  {height.size}
                </div>
                <p className="font-mono text-micro break-all text-ink-subtle">{height.token}</p>
              </div>
            ))}
          </div>
        </ShowcaseSpecimen>
      </div>
    </div>
  </ShowcaseSection>
);
