import { TimestampedTauriTelemetryMessage } from "./messageTypes";

export const getBookendTimestamps = (
  session: TimestampedTauriTelemetryMessage[],
) => {
  let firstTimestamp: number | undefined;
  let lastTimestamp: number | undefined;
  for (const timestampedMessage of session) {
    const { message } = timestampedMessage;
    if ("timestamp" in message) {
      firstTimestamp = Math.min(
        firstTimestamp ?? message.timestamp,
        message.timestamp,
      );
      lastTimestamp = Math.max(
        lastTimestamp ?? message.timestamp,
        message.timestamp,
      );
    }
  }

  return { firstTimestamp, lastTimestamp };
};

// shift messages so first timestamp is 0
// assumes first is indeed the first
// TODO: better error handling
export const getShiftedMessages = (
  session: TimestampedTauriTelemetryMessage[],
  firstTimestamp: number,
) => {
  const shiftedMessages: TimestampedTauriTelemetryMessage[] = session.map(
    (timestampedMessage) => {
      const { message } = timestampedMessage;
      if (firstTimestamp && "timestamp" in message) {
        return {
          ...timestampedMessage,
          message: {
            ...message,
            timestamp: message.timestamp - firstTimestamp,
          },
        };
      }
      return timestampedMessage;
    },
  );
  return shiftedMessages;
};

// assumes first <= last
// TODO: better error handling
export const getSessionDuration = (
  firstTimestamp: number,
  lastTimestamp: number,
) => {
  const durationSec = (lastTimestamp - firstTimestamp) / 1000;
  const durationMin = durationSec / 60;
  const formattedMin = Math.floor(durationMin);
  const formattedSec = Math.floor(durationSec) % 60;
  return `${formattedMin}m ${formattedSec}s`;
};
