export type DailySetting = {
  dateKey: string;
  title: string;
  place: string;
  time: string;
  scene: string;
  prompt: string;
};

// pad removed; rely on Intl formatting for timezone-aware date keys

export function getTodayKey(date = new Date(), timeZone = 'Europe/Berlin'): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const [{ value: y }, , { value: m }, , { value: d }] = formatter.formatToParts(date);
  return `${y}-${m}-${d}`;
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return hash >>> 0;
}

function seededPick<T>(arr: T[], seed: number, salt: number): T {
  const combined = (seed ^ (salt * 2654435761)) >>> 0;
  const idx = combined % arr.length;
  return arr[idx];
}

const PLACES = [
  'a foggy pier at dawn',
  'a crowded night market',
  'an empty museum after closing',
  'a quiet suburban cul-de-sac',
  'a mountain pass above the clouds',
  'a retro-futurist train carriage',
  'a lighthouse during a storm',
  'a glasshouse full of rare plants',
  'a ferry crossing a dark river',
  'a city rooftop garden',
];

const TIMES = [
  'blue hour',
  'high noon',
  'golden hour',
  'midnight',
  'the minute before rain',
  'the last train',
  'first snowfall',
  'the longest day of the year',
  'a power outage',
  'the quiet after a festival',
];

const SCENES = [
  'two strangers recognize each other from a dream',
  'a delivery arrives with no sender',
  'a song only one person can hear plays again',
  'a missing sign is replaced with a handwritten one',
  'the elevator stops between floors',
  'a flock of birds draws a message in the sky',
  'an old promise is accidentally kept',
  'something valuable is lost, then found by the wrong person',
  'a door that shouldn\'t exist opens',
  'a rumor becomes a map',
];

export function generateSettingForDate(date = new Date()): DailySetting {
  const key = getTodayKey(date);
  const seed = hashString(key);
  const place = seededPick(PLACES, seed, 17);
  const time = seededPick(TIMES, seed, 73);
  const scene = seededPick(SCENES, seed, 137);
  const title = `${place}, ${time}`;
  const prompt = `${scene}.`;
  return {
    dateKey: key,
    title,
    place,
    time,
    scene,
    prompt,
  };
}

export function getTodaySetting(): DailySetting {
  return generateSettingForDate(new Date());
}


