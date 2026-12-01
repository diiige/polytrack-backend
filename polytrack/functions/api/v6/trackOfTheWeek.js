import { communityTrackImports } from "../../../shared/track-catalog.js";

// Mirrors the Netlify API: the featured map rotates weekly through the catalog, anchored to a UTC Monday.
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const FIRST_MONDAY_UTC = Date.UTC(1970, 0, 5);
const SUPPORTED_VERSION = "0.6.3";
const ENVIRONMENT_NUMBERS = { Summer: 1, Winter: 2, Desert: 3 };

function trackOfTheWeek(now = new Date()) {
  const weekNumber = Math.floor((now.getTime() - FIRST_MONDAY_UTC) / WEEK_MS);
  const count = communityTrackImports.length;
  const track = communityTrackImports[((weekNumber % count) + count) % count];
  const endTime = new Date(FIRST_MONDAY_UTC + (weekNumber + 1) * WEEK_MS);
  return {
    serverTime: now.toISOString(),
    current: {
      trackId: track.id,
      name: track.name,
      author: track.author,
      lastModified: track.lastModified,
      environment: ENVIRONMENT_NUMBERS[track.environment],
      thumbnailUrl: `/main/tracks/community/thumbnails/${track.assetFile.replace(/\.track$/, ".png")}`,
      coverUrl: null,
      trackUrl: `/main/tracks/community/${track.assetFile}`,
      endTime: endTime.toISOString(),
    },
  };
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  if (url.searchParams.get("version") !== SUPPORTED_VERSION) {
    return Response.json({ error: "Unsupported PolyTrack version" }, { status: 400 });
  }
  return Response.json(trackOfTheWeek(), { headers: { "Cache-Control": "no-store" } });
}
