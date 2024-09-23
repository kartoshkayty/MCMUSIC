function secondsToDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secondsString = `${seconds % 60}`.padEnd(2, "0");

  const duration = `${minutes}:${secondsString}`;

  return duration;
}

export { secondsToDuration };
