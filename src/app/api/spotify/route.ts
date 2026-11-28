import { NextResponse } from "next/server";
import { DISCORD_ID } from "@/constants/portfolio";

export const dynamic = "force-dynamic";

const SPOTIFY_TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const SPOTIFY_NOW_PLAYING_ENDPOINT =
  "https://api.spotify.com/v1/me/player/currently-playing";
const SPOTIFY_RECENTLY_PLAYED_ENDPOINT =
  "https://api.spotify.com/v1/me/player/recently-played?limit=1";

interface SpotifyArtist {
  name: string;
}

interface SpotifyImage {
  url: string;
}

interface SpotifyTrack {
  name: string;
  duration_ms: number;
  external_urls?: { spotify?: string };
  artists: SpotifyArtist[];
  album: {
    name: string;
    images: SpotifyImage[];
  };
}

async function getSpotifyAccessToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<string | null> {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(SPOTIFY_TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data.access_token ?? null;
}

export async function GET() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  // 1. Primary: Official Spotify Web API (works 24/7 on mobile, desktop, any device)
  if (clientId && clientSecret && refreshToken) {
    try {
      const accessToken = await getSpotifyAccessToken(
        clientId,
        clientSecret,
        refreshToken
      );

      if (accessToken) {
        const nowRes = await fetch(SPOTIFY_NOW_PLAYING_ENDPOINT, {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });

        if (nowRes.status === 200) {
          const nowJson = (await nowRes.json()) as {
            is_playing: boolean;
            progress_ms?: number;
            item?: SpotifyTrack;
          };

          if (nowJson.item) {
            return NextResponse.json({
              isPlaying: Boolean(nowJson.is_playing),
              isRecentlyPlayed: !nowJson.is_playing,
              song: nowJson.item.name,
              artist: nowJson.item.artists.map((a) => a.name).join(", "),
              album: nowJson.item.album.name,
              albumArtUrl: nowJson.item.album.images?.[0]?.url ?? "",
              songUrl: nowJson.item.external_urls?.spotify ?? "",
              progressMs: nowJson.progress_ms ?? 0,
              durationMs: nowJson.item.duration_ms ?? 0,
              source: "spotify-api",
              spotifyApiConfigured: true,
            });
          }
        }

        // Fallback to recently played when nothing is actively playing
        const recentRes = await fetch(SPOTIFY_RECENTLY_PLAYED_ENDPOINT, {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });

        if (recentRes.ok) {
          const recentJson = (await recentRes.json()) as {
            items?: { track: SpotifyTrack; played_at: string }[];
          };
          const recentItem = recentJson.items?.[0];

          if (recentItem?.track) {
            return NextResponse.json({
              isPlaying: false,
              isRecentlyPlayed: true,
              song: recentItem.track.name,
              artist: recentItem.track.artists.map((a) => a.name).join(", "),
              album: recentItem.track.album.name,
              albumArtUrl: recentItem.track.album.images?.[0]?.url ?? "",
              songUrl: recentItem.track.external_urls?.spotify ?? "",
              playedAt: recentItem.played_at,
              source: "spotify-api",
              spotifyApiConfigured: true,
            });
          }
        }
      }
    } catch (error) {
      console.error("Official Spotify API error:", error);
    }
  }

  // 2. Secondary fallback: Lanyard (Discord presence)
  try {
    const lanyardRes = await fetch(
      `https://api.lanyard.rest/v1/users/${DISCORD_ID}`,
      { cache: "no-store" }
    );

    if (lanyardRes.ok) {
      const json = await lanyardRes.json();
      if (json.success && json.data?.listening_to_spotify && json.data?.spotify) {
        const sp = json.data.spotify;
        return NextResponse.json({
          isPlaying: true,
          isRecentlyPlayed: false,
          song: sp.song,
          artist: sp.artist,
          album: sp.album,
          albumArtUrl: sp.album_art_url ?? "",
          songUrl: sp.track_id
            ? `https://open.spotify.com/track/${sp.track_id}`
            : "",
          source: "lanyard",
          spotifyApiConfigured: false,
        });
      }
    }
  } catch (error) {
    console.error("Lanyard fallback error:", error);
  }

  return NextResponse.json({
    isPlaying: false,
    isRecentlyPlayed: false,
    song: "Currently Offline",
    artist: "Not playing anything on Spotify right now.",
    album: "",
    albumArtUrl: "",
    songUrl: "",
    source: "lanyard",
    spotifyApiConfigured: Boolean(clientId && clientSecret && refreshToken),
  });
}
