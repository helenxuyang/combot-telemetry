import { Robot } from "../../robot";

export const findClosestTimestamp = (
  targetUnixTimestamp: number,
  timestamps: number[],
  unixTimestamps: number[],
) => {
  let minDistance = Infinity;
  let closestTimestamp = 0;
  for (let i = 0; i < unixTimestamps.length; i++) {
    const unixTimestamp = unixTimestamps[i];
    const diff = Math.abs(unixTimestamp - targetUnixTimestamp);
    if (diff < minDistance) {
      minDistance = diff;
      closestTimestamp = timestamps[i];
    }
  }
  return { timestamp: closestTimestamp, diff: minDistance };
};

export const findClosestTimestampFromRobot = (
  targetUnixTimestamp: number,
  robot: Robot,
) => {
  let closestTimestamps: { timestamp: number; diff: number }[] = [];
  Object.values(robot.escs).forEach((esc) => {
    closestTimestamps.push(
      findClosestTimestamp(
        targetUnixTimestamp,
        esc.timestamps,
        esc.unixTimestamps,
      ),
    );
  });
  let minDistance = Infinity;
  let closestTimestamp = closestTimestamps[0].timestamp;
  closestTimestamps.forEach((candidate) => {
    const { diff, timestamp } = candidate;
    if (diff < minDistance) {
      minDistance = diff;
      closestTimestamp = timestamp;
    }
  });
  return closestTimestamp;
};
