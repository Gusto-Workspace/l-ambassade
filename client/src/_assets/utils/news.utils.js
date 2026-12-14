const fallbackLabels = ["À table", "Au jardin", "La soirée", "L’Ambassade"];

function normalizeDate(value) {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate;
}

export function stripNewsHtml(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getNewsLabel(item, index = 0) {
  return String(
    item?.label ||
      item?.category ||
      item?.tag ||
      item?.type ||
      fallbackLabels[index % fallbackLabels.length],
  );
}

export function getNewsImage(item, fallback = "/img/news/header.webp") {
  return String(item?.image || fallback);
}

export function getNewsExcerpt(value, maxLength = 180) {
  const plainText = stripNewsHtml(value);

  return plainText.length > maxLength
    ? `${plainText.slice(0, maxLength).trim()}…`
    : plainText;
}

export function getVisibleNews(restaurantData) {
  return (restaurantData?.news || []).filter((item) => item?.visible !== false);
}

export function hasVisibleNews(restaurantData) {
  return getVisibleNews(restaurantData).length > 0;
}

const parisClock = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris", year: "numeric", month: "numeric", day: "numeric",
  hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23",
});

function parisWallTime(ms) {
  const parts = Object.fromEntries(parisClock.formatToParts(ms).map(({ type, value }) => [type, value]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second, ms % 1000);
}

function archiveTime(ms) {
  // 14 jours à la même heure de Paris, même si le décalage UTC change.
  const target = parisWallTime(ms) + 14 * 86400000;
  const summer = target - 2 * 3600000;
  return parisWallTime(summer) === target ? summer : target - 3600000;
}

export function getNewsSections(restaurantData, now = Date.now()) {
  const recent = [];
  const previous = [];
  let nextChange = Infinity;
  for (const item of getVisibleNews(restaurantData)) {
    const published = normalizeDate(item.scheduledAt ?? item.published_at);
    if (!published) {
      previous.push(item);
      continue;
    }
    if (+published > now) {
      nextChange = Math.min(nextChange, +published);
      continue;
    }
    const cutoff = archiveTime(+published);
    if (now < cutoff) {
      recent.push(item);
      nextChange = Math.min(nextChange, cutoff);
    } else {
      previous.push(item);
    }
  }
  return { recent, previous, nextChange };
}

export function formatNewsDate(value) {
  const parsedDate = normalizeDate(value);

  if (!parsedDate) {
    return "";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}
