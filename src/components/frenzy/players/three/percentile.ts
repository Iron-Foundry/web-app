/**
 * The value at `share` of the sorted order of `values`: the element a full ascending sort puts
 * at index floor((n - 1) * share), 0 for no values. Reads a copy, so `values` keeps its order.
 * A selection finds it in linear time on average, where a sort costs n log n.
 */
export function percentileOf(values: ArrayLike<number>, share: number): number {
  const n = values.length;
  if (n === 0) return 0;
  const rows = Float64Array.from(values);
  const target = Math.floor((n - 1) * share);
  let low = 0;
  let high = n - 1;
  while (low < high) {
    const pivot = medianOfThree(rows[low] as number, rows[(low + high) >> 1] as number, rows[high] as number);
    let i = low;
    let j = high;
    while (i <= j) {
      while ((rows[i] as number) < pivot) i++;
      while ((rows[j] as number) > pivot) j--;
      if (i <= j) {
        const held = rows[i] as number;
        rows[i] = rows[j] as number;
        rows[j] = held;
        i++;
        j--;
      }
    }
    if (target <= j) high = j;
    else if (target >= i) low = i;
    else break;
  }
  return rows[target] as number;
}

function medianOfThree(a: number, b: number, c: number): number {
  return Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
}
