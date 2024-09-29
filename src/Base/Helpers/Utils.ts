function formatDate(date: Date): string {
  return `${date.getDate()}.${
    date.getMonth() + 1
  }.${date.getFullYear()}_${date.getSeconds()}-${date.getMinutes()}-${date.getHours()}`;
}
