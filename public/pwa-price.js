// BEGIN MIRA BLOCK
export function formatKrMax2(ore){
  const kronor = Math.round(Number(ore)) / 100;
  return new Intl.NumberFormat('sv-SE', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(kronor) + ' kr';
}
// END MIRA BLOCK