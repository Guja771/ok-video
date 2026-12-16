export default {
  async fetch(request) {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return new Response("Missing id", { status: 400 });

    const res = await fetch("https://ok.ru" + id, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
      }
    });
    const html = await res.text();
    const match = html.match(/data-video="([^"]+)"/) || html.match(/https?:\/\/[^"\\]+\.mp4[^"\\]*/);
    
    if (match) {
      let videoUrl = match[0].replace(/&amp;/g, "&").replace(/\\u0026/g, "&");
      if (videoUrl.startsWith("data-video=")) {
        const json = JSON.parse(match[1].replace(/&quot;/g, '"'));
        videoUrl = json.videoSrc;
      }
      return Response.redirect(videoUrl, 302);
    }
    return new Response("Video not found", { status: 404 });
  }
};
