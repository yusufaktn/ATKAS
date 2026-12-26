export const sayfalar = import.meta.glob<string>('../../data/makine-gorselleri/*.jpg', {
  eager: true, query: '?url', import: 'default'
});
