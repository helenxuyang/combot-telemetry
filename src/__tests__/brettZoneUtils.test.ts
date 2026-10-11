import { describe, expect, it } from "vitest";
import {
  getLastPathSegment,
  parseFightUrl,
} from "../features/brettZone/brettZoneUtils";

describe("brettZoneUtils", () => {
  describe("getLastPathSegment", () => {
    it("parses last path segment for valid URL", () => {
      const url = new URL(
        "https://brettzone.nhrl.io/brettZone/v2/f/W-2?tournamentID=nhrl_sep26pro_30lb",
      );
      expect(getLastPathSegment(url)).toEqual("W-2");
    });

    it("throws error for URL with no path", () => {
      const url = new URL("https://brettzone.nhrl.io");
      expect(() => getLastPathSegment(url)).toThrow(
        "Cannot parse last path segment for url https://brettzone.nhrl.io",
      );
    });
  });

  describe("parseBrettZoneUrl", () => {
    it("parses fight ID and tournament ID for valid URL", () => {
      const url =
        "https://brettzone.nhrl.io/brettZone/v2/f/W-2?tournamentID=nhrl_sep26pro_30lb";
      const parsedUrl = parseFightUrl(url);
      expect(parsedUrl.fightId).toEqual("W-2");
      expect(parsedUrl.tournamentId).toEqual("nhrl_sep26pro_30lb");
    });

    it("throws error for missing tournament ID", () => {
      const url = "https://brettzone.nhrl.io/brettZone/v2/f/W-2";
      expect(() => parseFightUrl(url)).toThrow(
        "Cannot parse tournament ID for url https://brettzone.nhrl.io/brettZone/v2/f/W-2",
      );
    });
  });
});
