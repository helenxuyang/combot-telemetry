import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { TimestampedTauriTelemetryMessage } from "./messageTypes";

type MessagesState = {
  parsedMessages: TimestampedTauriTelemetryMessage[];
};

type MessagesActions = {
  setParsedMessages: (
    parsedMessages: TimestampedTauriTelemetryMessage[],
  ) => void;
};

const useMessagesStore = create<
  MessagesState & MessagesActions,
  [["zustand/immer", never]]
>(
  immer((set) => ({
    parsedMessages: [],
    setParsedMessages: (parsedMessages: TimestampedTauriTelemetryMessage[]) =>
      set((state) => {
        state.parsedMessages = parsedMessages;
      }),
  })),
);

export const useParsedMessages = () =>
  useMessagesStore((state) => state.parsedMessages);
export const useSetParsedMessages = () =>
  useMessagesStore((state) => state.setParsedMessages);
