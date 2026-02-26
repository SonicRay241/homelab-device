function log(...args: any[]) {
  const timestamp = new Date().toISOString();
  const [date, time] = timestamp.split("T");
  console.log(`[${date} ${time.split(".")[0]}]`, ...args);
}

export default log;