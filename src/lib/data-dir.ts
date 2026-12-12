import path from "node:path";

/** Docker sets VIDEO_DIR=/app/data/videos (the "videos" volume, kept for its OSM extracts); local dev uses ./.data. */
export const dataDir = () => process.env.VIDEO_DIR || path.join(process.cwd(), ".data", "videos");
