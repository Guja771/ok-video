export default {
  async fetch(request) {
    const url = new URL(request.url);
    let id = url.searchParams.get("id");
    if (!id) return new Response("Missing id", { status: 400 });
    
    const numId = id.replace(/\D/g, "");
    const embedUrl = "https://ok.ru" + "/videoembed/" + numId;

    const res = await fetch(embedUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.8"
      }
    });
    const html = await res.text();
    const match = html.match(/data-options="([^"]+)"/);
    
    if (match) {
      try {
        const decoded = match[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');
        const options = JSON.parse(decoded);
        const rawMeta = options.flashvars.metadata;
        const metadata = typeof rawMeta === "string" ? JSON.parse(rawMeta) : rawMeta;
        
        if (metadata.hlsManifestUrl) {
          return Response.redirect(metadata.hlsManifestUrl, 302);
        }
        if (metadata.videos && metadata.videos.length > 0) {
          const sd = metadata.videos.find(v => v.name === "sd") || metadata.videos[metadata.videos.length - 1];
          return Response.redirect(sd.url, 302);
        }
      } catch (e) {
        return new Response("Parse error: " + e.message, { status: 500 });
      }
    }
    return new Response("Video not found", { status: 404 });
  }
};
