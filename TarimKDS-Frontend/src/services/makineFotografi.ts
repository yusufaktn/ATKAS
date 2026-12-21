interface CommonsGorsel {
  thumburl?: string;
  descriptionurl?: string;
  extmetadata?: Record<string, { value?: string }>;
}

export function kaynakAdresi(terim: string) {
  return 'https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=' + encodeURIComponent(terim);
}

export async function fotografBul(terim: string, signal: AbortSignal) {
  const sorgu = new URLSearchParams({
    action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '10',
    gsrsearch: terim + ' filetype:bitmap', prop: 'imageinfo', iiprop: 'url|extmetadata',
    iiurlwidth: '480', format: 'json', formatversion: '2', origin: '*',
  });
  const yanit = await fetch('https://commons.wikimedia.org/w/api.php?' + sorgu, { signal });
  if (!yanit.ok) throw new Error('Görsel servisine ulaşılamadı.');
  const veri: { query?: { pages?: { imageinfo?: CommonsGorsel[] }[] } } = await yanit.json();
  for (const sayfa of veri.query?.pages ?? []) {
    const bilgi = sayfa.imageinfo?.[0];
    if (!bilgi?.thumburl?.startsWith('https://upload.wikimedia.org/') ||
        !bilgi.descriptionurl?.startsWith('https://commons.wikimedia.org/')) continue;
    const lisans = bilgi.extmetadata?.LicenseShortName?.value;
    const yazar = bilgi.extmetadata?.Artist?.value?.replace(/<[^>]*>/g, '').trim();
    if (lisans && yazar) {
      return { resim: bilgi.thumburl, kaynak: bilgi.descriptionurl, lisans, yazar };
    }
  }
  return null;
}
