
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  const overdueMilliseconds =
    returnDate.getTime() - dueDate.getTime();

  const overdueDays = Math.ceil(
    overdueMilliseconds / millisecondsPerDay,
  );

  if (overdueDays <= 0) {
    return 0;
  }

  return overdueDays * ratePerDay;
}
