/**
 * Tarif publik yang ditampilkan pada katalog dan formulir pesanan.
 *
 * Nilai otoritatif yang ditagihkan tetap dihitung oleh
 * `public.create_package_order` di PostgreSQL. Jaga nilai ini tetap sama
 * dengan tarif pada fungsi tersebut.
 */
export const PACKAGE_PRICING = {
  familyPlus: {
    monthlyIdr: 29_000,
    yearlyIdr: 249_000,
  },
  schoolPerintis: {
    yearlyPerStudentIdr: 39_000,
    minimumSeats: 50,
    maximumSeats: 10_000,
  },
} as const;

export function formatRupiah(amountIdr: number): string {
  return `Rp${amountIdr.toLocaleString("id-ID")}`;
}
