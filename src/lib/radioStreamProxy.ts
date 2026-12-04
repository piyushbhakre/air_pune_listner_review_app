import type { NextRequest } from "next/server";
import { CHANNEL_STREAM_LINKS } from "@/constants/channelLinkConstant";

function getBaseDomain(hostname: string): string {
  const parts = hostname.toLowerCase().split(".");
  return parts.length >= 2 ? parts.slice(-2).join(".") : hostname.toLowerCase();
}

function isAllowedStreamUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }

    const configuredUrls = Object.values(CHANNEL_STREAM_LINKS).map((u) => new URL(u));
    const allowedExactHosts = new Set(configuredUrls.map((u) => u.hostname.toLowerCase()));
    const allowedBaseDomains = new Set(configuredUrls.map((u) => getBaseDomain(u.hostname)));

    const candidateHost = parsed.hostname.toLowerCase();
    const candidateBase = getBaseDomain(candidateHost);

    if (allowedExactHosts.has(candidateHost) || allowedBaseDomains.has(candidateBase)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function buildProxyUrl(targetUrl: string): string {
  return `/api/radio-stream?url=${encodeURIComponent(targetUrl)}`;
}

function rewriteM3u8Playlist(playlistText: string, baseUrl: string): string {
  return playlistText
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      if (trimmed.startsWith("#")) {
        return line.replace(/URI="([^"]+)"/g, (_, uri: string) => {
          try {
            const resolved = new URL(uri, baseUrl).toString();
            return `URI="${buildProxyUrl(resolved)}"`;
          } catch {
            return `URI="${uri}"`;
          }
        });
      }

      try {
        const resolved = new URL(trimmed, baseUrl).toString();
        return buildProxyUrl(resolved);
      } catch {
        return line;
      }
    })
    .join("\n");
}

async function fetchUpstreamStream(targetUrl: string): Promise<Response> {
  const baseHeaders: HeadersInit = {
    Accept: "*/*",
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  };

  const firstAttempt = await fetch(targetUrl, {
    headers: baseHeaders,
    cache: "no-store",
  });

  if (firstAttempt.status === 403) {
    return fetch(targetUrl, {
      headers: {
        ...baseHeaders,
        Origin: "https://wavespb.com",
        Referer: "https://wavespb.com/",
      },
      cache: "no-store",
    });
  }

  return firstAttempt;
}

export async function handleRadioStreamProxy(request: NextRequest): Promise<Response> {
  const rawUrl = request.nextUrl.searchParams.get("url");
  const isCheckOnly = request.nextUrl.searchParams.get("check") === "1";

  if (!rawUrl) {
    return Response.json({ airing: false, error: "Missing stream url" }, { status: 400 });
  }

  const validatedUrl = isAllowedStreamUrl(rawUrl);
  if (!validatedUrl) {
    return Response.json({ airing: false, error: "Disallowed stream host" }, { status: 403 });
  }

  try {
    const upstreamRes = await fetchUpstreamStream(validatedUrl.toString());

    if (isCheckOnly) {
      if (!upstreamRes.ok) {
        return Response.json(
          { airing: false, upstreamStatus: upstreamRes.status },
          { headers: { "Cache-Control": "no-store" } }
        );
      }
      const preview = await upstreamRes.text();
      const hasValidPlaylist = preview.includes("#EXTM3U");
      return Response.json(
        { airing: hasValidPlaylist, upstreamStatus: upstreamRes.status },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    if (!upstreamRes.ok) {
      return new Response("Stream currently not airing", {
        status: upstreamRes.status,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const contentType = upstreamRes.headers.get("content-type") ?? "";
    const effectiveBaseUrl = upstreamRes.url || validatedUrl.toString();
    const isPlaylist =
      contentType.toLowerCase().includes("mpegurl") ||
      validatedUrl.pathname.toLowerCase().endsWith(".m3u8");

    if (isPlaylist) {
      const playlistText = await upstreamRes.text();
      const rewritten = rewriteM3u8Playlist(playlistText, effectiveBaseUrl);
      return new Response(rewritten, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.apple.mpegurl",
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }

    return new Response(upstreamRes.body, {
      status: 200,
      headers: {
        "Content-Type": contentType || "video/mp2t",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    if (isCheckOnly) {
      return Response.json(
        { airing: false, upstreamStatus: 0 },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    return new Response("Upstream stream unreachable", {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
