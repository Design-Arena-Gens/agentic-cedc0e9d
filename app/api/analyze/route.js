import { resolveChannelIdFromHandle, fetchChannelVideoIds, fetchVideoMetadata, analyzeChannelStyle } from "@/lib/youtube";

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const channelsParam = searchParams.get("channels") || "";
    const channelUrls = channelsParam.split(",").map(s=>s.trim()).filter(Boolean);
    if (!channelUrls.length) return Response.json({ error: "channels required" }, { status: 400 });

    const channelIds = await Promise.all(channelUrls.map(u => resolveChannelIdFromHandle(u)));
    const videoIdLists = await Promise.all(channelIds.map(id => fetchChannelVideoIds(id, 12)));
    const allVideoIds = [...new Set(videoIdLists.flat())];

    const metas = await Promise.all(allVideoIds.map(id => fetchVideoMetadata(id).catch(()=>null)));
    const videoMetas = metas.filter(Boolean);
    if (!videoMetas.length) return Response.json({ error: "Failed to fetch videos" }, { status: 500 });

    const style = analyzeChannelStyle(videoMetas);

    return Response.json({
      channelIds,
      sampledCount: videoMetas.length,
      titleInsights: { commonPatterns: style.commonPatterns, topTitleWords: style.topTitleWords },
      topKeywords: style.topKeywords
    });
  } catch (e) {
    return Response.json({ error: e.message || String(e) }, { status: 500 });
  }
}
