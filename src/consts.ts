export const SITE_NAME = 'Ashutosh Bhattarai';
export const EMAIL = 'bhattaraiaasu1@gmail.com';
export const GITHUB_USER = 'LCfreak';
export const CV_PDF = 'Ashutosh-Bhattarai-CV.pdf';

/** Prefix an absolute site path ("/cv/") with the configured base path. */
export const url = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;

export const isoDate = (d: Date | string) => new Date(d).toISOString().slice(0, 10);

export const sortUpdates = <T extends { data: { date: Date; seq: number } }>(xs: T[]) =>
  [...xs].sort((a, b) => +b.data.date - +a.data.date || b.data.seq - a.data.seq);
