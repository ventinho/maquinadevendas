import { test } from "node:test";
import assert from "node:assert/strict";
import { initBody, mapPublishStatus, planChunks } from "./tiktok.ts";

const MB = 1024 * 1024;

test("ficheiro pequeno: um único bloco", () => {
  const p = planChunks(8 * MB);
  assert.equal(p.total, 1);
  assert.deepEqual(p.ranges, [{ start: 0, end: 8 * MB - 1 }]);
});

test("ficheiro de 100 MB: blocos de 32 MB, o último absorve o resto", () => {
  const size = 100 * MB;
  const p = planChunks(size);
  assert.equal(p.total, 3);
  assert.equal(p.ranges[2].end, size - 1);
  assert.ok(p.ranges[2].end - p.ranges[2].start + 1 <= 64 * MB);
  assert.equal(p.ranges[1].start, 32 * MB);
});

test("corpo do init", () => {
  const b = initBody(1000, "x".repeat(3000), "SELF_ONLY");
  assert.equal(b.post_info.title.length, 2200);
  assert.deepEqual(b.source_info, { source: "FILE_UPLOAD", video_size: 1000, chunk_size: 1000, total_chunk_count: 1 });
});

test("estados", () => {
  assert.equal(mapPublishStatus("PROCESSING_UPLOAD"), "wait");
  assert.equal(mapPublishStatus("PUBLISH_COMPLETE"), "done");
  assert.equal(mapPublishStatus("FAILED"), "failed");
});
