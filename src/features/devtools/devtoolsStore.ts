import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { TimestampedTauriTelemetryMessage } from "../../messageTypes";

type DevToolsState = {
  messageQueue: TimestampedTauriTelemetryMessage[];
};

type DevToolsActions = {
  setMessageQueue: (messageQueue: TimestampedTauriTelemetryMessage[]) => void;
  queueMessage: (message: TimestampedTauriTelemetryMessage) => void;
};

const useDevToolsStore = create<
  DevToolsState & DevToolsActions,
  [["zustand/immer", never]]
>(
  immer((set) => ({
    messageQueue: [],
    setMessageQueue: (messageQueue) =>
      set((state) => {
        state.messageQueue = messageQueue;
      }),
    queueMessage: (message) =>
      set((state) => {
        state.messageQueue.push(message);
      }),
  })),
);

export const useMessageQueue = () =>
  useDevToolsStore((state) => state.messageQueue);
export const useSetMessageQueue = () =>
  useDevToolsStore((state) => state.setMessageQueue);
export const useQueueMessage = () =>
  useDevToolsStore((state) => state.queueMessage);
