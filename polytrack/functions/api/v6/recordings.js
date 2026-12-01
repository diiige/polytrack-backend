// Returns the stored recordings for the given score ids, in the same order as requested (null when missing).
// The game uses this to open another player's replay from the leaderboard.
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const ids = (url.searchParams.get("ids") || "")
    .split(",")
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isSafeInteger(value) && value > 0);
  if (ids.length === 0) return Response.json([], { headers: { "Cache-Control": "no-store" } });

  const placeholders = ids.map(() => "?").join(", ");
  const result = await context.env.DB.prepare(
    `SELECT id, recording, frames, COALESCE(car_style, 'default') AS carStyle
     FROM scores WHERE id IN (${placeholders})`
  ).bind(...ids).all();

  const byId = new Map(result.results.map((row) => [Number(row.id), row]));
  const records = ids.map((id) => {
    const row = byId.get(id);
    if (!row) return null;
    return {
      recording: row.recording,
      verifiedState: 1,
      frames: Number(row.frames),
      carStyle: row.carStyle,
    };
  });
  return Response.json(records, { headers: { "Cache-Control": "no-store" } });
}
