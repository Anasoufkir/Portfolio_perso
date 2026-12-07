import { serveMedia } from '../_lib/media';

export const dynamic = 'force-dynamic';

export function GET() {
  return serveMedia('cv', true);
}
