import type { FloorDemoInfo } from '../types/tower';

/**
 * SINGLE SOURCE OF TRUTH FOR DEMO FLOOR METADATA.
 *
 * All values below are illustrative demonstration placeholders only.
 * They are NOT actual property quotations, specifications, or verified availability.
 * Update this single object when confirmed project data is provided.
 */
export const FLOOR_CONFIGURATION: Record<number, FloorDemoInfo> = {
  1: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  2: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  3: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  4: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  5: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  6: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  7: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  8: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  9: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  10: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  11: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  12: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  13: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  14: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  15: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  16: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  17: { homeType: 'Demo Residence', price: 'Demo price', availability: 'Illustrative' },
  18: { homeType: 'Demo Penthouse', price: 'Demo price', availability: 'Illustrative' },
};

export function getFloorInfo(level: number): FloorDemoInfo {
  return (
    FLOOR_CONFIGURATION[level] ?? {
      homeType: 'Demo Residence',
      price: 'Demo price',
      availability: 'Illustrative',
    }
  );
}
