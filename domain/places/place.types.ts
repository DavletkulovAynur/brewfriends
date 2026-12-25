export const DATABASE_PLACE_TYPES = ["cafe", "coworking", "anticafe", "library"] as const;

export type DatabasePlaceType = typeof DATABASE_PLACE_TYPES[number];

export function isDatabasePlaceType(value: unknown): value is DatabasePlaceType {
  return DATABASE_PLACE_TYPES.some((type) => type === value);
}

export type CatalogPlace = {
  id: string;
  type: DatabasePlaceType;
  name: string;
  address: string;
  lat: number;
  lng: number;
};
