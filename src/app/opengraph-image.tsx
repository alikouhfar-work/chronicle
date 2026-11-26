import { ImageResponse } from 'next/og';
import { OG_CARD_SIZE, OG_PALETTE as P } from '@/shared/constants/ogPalette';

/**
 * The default share card, used by every route that does not set its own image.
 *
 * Registered as the `opengraph-image` file convention at the app root, so Next
 * emits `og:image` + `og:image:width/height/type/alt` for the whole tree. Pages
 * that set `openGraph.images` explicitly still win — deep pages use a TMDB poster,
 * which beats any generic card.
 *
 * 1200×630 is the 1.91:1 that Open Graph, Slack and Discord expect. The previous
 * fallback was `public/icons/logo.png` — a 1024×1024 square, which every consumer
 * either letterboxes or crops, and it carried no product copy at all.
 *
 * Statically generated at build time: no request-time API is used, so this is
 * prerendered once and cached rather than rendered per share.
 */
export const alt = 'Chronicle — your personal movie and TV archive';
export const size = OG_CARD_SIZE;
export const contentType = 'image/png';

const OgImage = () =>
  new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: P.canvas,
          // A single-hue violet wash, matching `.ambient-glow` in globals.css.
          backgroundImage: `radial-gradient(900px 460px at 18% -10%, ${P.accentGlow}, transparent 70%),
                            radial-gradient(700px 420px at 100% 110%, ${P.accent}26, transparent 70%)`,
          padding: 72,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: 16,
              backgroundColor: P.accentFill,
              boxShadow: `0 8px 24px -8px ${P.accentGlow}`,
            }}
          >
            {/* A 2×2 film frame, drawn with divs so Satori needs no icon font. */}
            <div style={{ display: 'flex', flexWrap: 'wrap', width: 26, height: 26, gap: 4 }}>
              {[0, 1, 2, 3].map((cell) => (
                <div
                  key={cell}
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 3,
                    backgroundColor: P.ink,
                    opacity: cell === 3 ? 0.45 : 1,
                  }}
                />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: P.ink }}>
            Chronicle
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: 78,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              fontWeight: 800,
              color: P.ink,
              maxWidth: 900,
            }}
          >
            Every film you&apos;ve watched. Every episode you haven&apos;t.
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: P.inkMuted, marginTop: 22 }}>
            A private archive for movies, series and watch progress.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: `1px solid ${P.line}`,
            paddingTop: 26,
          }}
        >
          <div style={{ display: 'flex', gap: 28 }}>
            {['Films', 'Series', 'Episodes', 'Notes'].map((label) => (
              <div key={label} style={{ display: 'flex', fontSize: 22, color: P.accent }}>
                {label}
              </div>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 44,
              padding: '0 22px',
              borderRadius: 9999,
              border: `1px solid ${P.line}`,
              backgroundColor: P.surface,
              fontSize: 20,
              fontWeight: 600,
              color: P.inkMuted,
            }}
          >
            Chronicle
          </div>
        </div>
      </div>
    ),
    { ...size },
  );

export default OgImage;
