import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { allPins } from '@/lib/pins';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => allPins.map(pin => ({ file: `${pin.id}.png` }));

const themes = [
  { bg: '#12304a', ink: '#ffffff', accent: '#ffc857', card: '#ffffff', cardInk: '#12304a' },
  { bg: '#f3ead9', ink: '#2b2a26', accent: '#a4471f', card: '#ffffff', cardInk: '#2b2a26' },
  { bg: '#3f4a34', ink: '#ffffff', accent: '#e9d8a6', card: '#fbf7ec', cardInk: '#2f3727' },
];

const font = (family: string, weight: number) => readFile(join(process.cwd(), `node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`));

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const index = allPins.findIndex(pin => `${pin.id}.png` === file);
  if (index < 0) return new Response('Not found', { status: 404 });
  const pin = allPins[index]; const t = themes[index % themes.length];
  const [display, body, bold] = await Promise.all([font('barlow-condensed', 700), font('public-sans', 500), font('public-sans', 700)]);
  const size = pin.lines.length > 6 ? 40 : 44;
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: t.bg, color: t.ink, padding: '80px 72px 64px', fontFamily: 'Body' }}>
      <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: t.accent }}>{pin.kicker}</div>
      <div style={{ display: 'flex', marginTop: 20, fontFamily: 'Display', fontSize: pin.title.length > 38 ? 108 : 122, lineHeight: 1.02 }}>{pin.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', flexGrow: 1, marginTop: 52, background: t.card, color: t.cardInk, borderRadius: 28, padding: '28px 44px' }}>
        {pin.lines.map(line => <div key={line} style={{ display: 'flex', alignItems: 'center', fontSize: size, lineHeight: 1.25 }}>
          <div style={{ display: 'flex', flexShrink: 0, width: 42, height: 42, marginRight: 28, borderRadius: 10, border: `5px solid ${t.cardInk}` }} />
          <div style={{ display: 'flex', flex: 1 }}>{line}</div>
        </div>)}
      </div>
      <div style={{ display: 'flex', marginTop: 48, fontSize: 46, fontWeight: 700 }}>otspackinglist.com</div>
      <div style={{ display: 'flex', marginTop: 10, fontSize: 25 }}>Independent resource, not affiliated with the U.S. Air Force</div>
    </div>,
    { width: 1000, height: 1500, fonts: [{ name: 'Display', data: display, weight: 700 }, { name: 'Body', data: body, weight: 500 }, { name: 'Body', data: bold, weight: 700 }] },
  );
}
