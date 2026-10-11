import { describe, expect, it } from "vitest";
import { findClosestTimestamp } from "../features/graph/playbackUtils";

describe("playbackUtils", () => {
  describe("findClosestTimestamp", () => {
    it("finds equal timestamp", () => {
      const timestamps = [1, 2, 3, 4, 5];
      const unixTimestamps = [1001, 1002, 1003, 1004, 1005];
      expect(findClosestTimestamp(1003, timestamps, unixTimestamps)).toEqual(3);
    });

    it("finds closest larger timestamp", () => {
      const timestamps = [1, 2, 3, 4, 5];
      const unixTimestamps = [1001, 1002, 1003, 1004, 1005];
      expect(findClosestTimestamp(1002.5, timestamps, unixTimestamps)).toEqual(
        3,
      );
    });

    it("handles single element array", () => {
      const timestamps = [1];
      const unixTimestamps = [100];
      expect(findClosestTimestamp(200, timestamps, unixTimestamps)).toEqual(1);
    });

    it("returns 0 for empty array", () => {
      expect(findClosestTimestamp(1, [], [])).toEqual(0);
    });

    it("returns 0 for unequal lengths", () => {
      expect(findClosestTimestamp(1, [1], [100, 200])).toEqual(0);
    });
  });
});
