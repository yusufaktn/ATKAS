import type { KullaniciRolu } from '../types/tarim.ts';

export function baslangicGorunumu(rol: KullaniciRolu | undefined, misafirHaritada: boolean) {
  if (rol === 'admin') return 'admin';
  if (rol === 'ziraat_muhendisi') return 'ziraat';
  return rol || misafirHaritada ? 'harita' : 'ana';
}
