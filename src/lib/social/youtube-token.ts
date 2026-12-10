import { accessTokenFromRefresh } from "./oauth-refresh";

export const youtubeConfigured = () =>
  Boolean(process.env.YOUTUBE_CLIENT_ID && process.env.YOUTUBE_CLIENT_SECRET && process.env.YOUTUBE_REFRESH_TOKEN);

/** Google keeps the refresh token unless it is revoked; a rotated one would still be stored. Access tokens last 1 h. */
export const getYouTubeAccessToken = () =>
  accessTokenFromRefresh({
    name: "YouTube",
    key: "youtube_refresh_token",
    envToken: process.env.YOUTUBE_REFRESH_TOKEN!,
    request: (refresh_token) =>
      fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.YOUTUBE_CLIENT_ID!,
          client_secret: process.env.YOUTUBE_CLIENT_SECRET!,
          grant_type: "refresh_token",
          refresh_token,
        }),
        signal: AbortSignal.timeout(30_000),
      }),
  });
