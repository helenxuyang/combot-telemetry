type BrettZoneFightId = {
  fightId: string;
  tournamentId: string;
};

export type BrettZoneRecording = {
  camera: string;
  proxy720: string;
  fightStartUnix: number;
  fightEndUnix: number;
  timeline: {
    fightStart: number;
    fightEnd: number;
  };
};

type BrettZoneFight = {
  recordings: BrettZoneRecording[];
};

export const getLastPathSegment = (url: URL) => {
  const pathSegments = url.pathname.split("/").filter(Boolean);
  const lastSegment = pathSegments.at(-1);
  if (!lastSegment) {
    throw Error(`Cannot parse last path segment for url ${url}`);
  }
  return lastSegment;
};

export const parseFightUrl = (urlString: string): BrettZoneFightId => {
  const url = new URL(urlString);
  const fightId = getLastPathSegment(url);
  const tournamentId = url.searchParams.get("tournamentID");
  if (!tournamentId) {
    throw Error(`Cannot parse tournament ID for url ${urlString}`);
  }
  return {
    fightId,
    tournamentId,
  };
};

export const fetchBrettZoneFight = async ({
  tournamentId,
  fightId,
}: BrettZoneFightId): Promise<BrettZoneFight> => {
  // const isDev = import.meta.env.DEV;
  // const xApiKey = `combot-telemetry-${isDev ? "dev" : "prod"}`;
  // const xApiKeyHeader = {
  //   "X-API-Key": xApiKey,
  // };

  try {
    const fightDataUrl = `https://brettzone.nhrl.io/brettZone/api.php/tournaments/${tournamentId}/fights/${fightId}`;
    const response = await fetch(fightDataUrl);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();
    return result.fight;
  } catch (error) {
    throw Error(`Could not fetch fight from BrettZone, ${error}`);
  }
};

export const getFightRecordings = async (url: string) => {
  const fightId = parseFightUrl(url);
  const fight = await fetchBrettZoneFight(fightId);
  return fight.recordings;
};
