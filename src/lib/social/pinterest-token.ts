import { accessTokenFromRefresh } from "./oauth-refresh";

export const pinterestConfigured = () =>
  Boolean(process.env.PINTEREST_APP_ID && process.env.PINTEREST_APP_SECRET && process.env.PINTEREST_REFRESH_TOKEN);

/** Pinterest returns a new continuous refresh token (60 days, renewable) on each refresh; stored as TikTok's is. */
export const getPinterestAccessToken = () =>
  accessTokenFromRefresh({
    name: "Pinterest",
    key: "pinterest_refresh_token",
    envToken: process.env.PINTEREST_REFRESH_TOKEN!,
    request: (refresh_token) =>
      fetch("https://api.pinterest.com/v5/oauth/token", {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${process.env.PINTEREST_APP_ID}:${process.env.PINTEREST_APP_SECRET}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "refresh_token", refresh_token }),
        signal: AbortSignal.timeout(30_000),
      }),
  });
