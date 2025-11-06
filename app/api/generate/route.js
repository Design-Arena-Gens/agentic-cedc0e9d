import { extractVideoId, fetchVideoMetadata, resolveChannelIdFromHandle, fetchChannelVideoIds, analyzeChannelStyle, generateSeoForVideo } from "@/lib/youtube";

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json();
    const { channels = [], videoUrl } = body || {};
    const vid = extractVideoId(videoUrl);
    if (!vid) return Response.json({ error: "Invalid video URL" }, { status: 400 });

    const target = await fetchVideoMetadata(vid);

    let style = { commonPatterns: [], topTitleWords: [], topKeywords: [] };
    if (Array.isArray(channels) && channels.length) {
      try {
        const channelIds = await Promise.all(channels.filter(Boolean).map(resolveChannelIdFromHandle));
        const videoIdLists = await Promise.all(channelIds.map(id => fetchChannelVideoIds(id, 10)));
        const ids = [...new Set(videoIdLists.flat())];
        const metas = await Promise.all(ids.map(id => fetchVideoMetadata(id).catch(()=>null)));
        const videoMetas = metas.filter(Boolean);
        if (videoMetas.length) style = analyzeChannelStyle(videoMetas);
      } catch {}
    }

    const out = generateSeoForVideo(target, style);
    return Response.json(out);
  } catch (e) {
    return Response.json({ error: e.message || String(e) }, { status: 500 });
  }
}
