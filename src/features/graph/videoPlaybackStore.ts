import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

export type SyncPoint = {
  graph: number | null;
  video: number | null;
};

type VideoPlaybackState = {
  isPlaybackActive: boolean;
  graphCurrentTime: number;
  syncPointStart: SyncPoint;
  syncPointEnd: SyncPoint;
};

type VideoPlaybackActions = {
  setIsPlaybackActive: (isPlaybackActive: boolean) => void;
  setGraphCurrentTime: (graphCurrentTime: number) => void;
  setSyncPointStart: (syncPoint: SyncPoint) => void;
  setSyncPointEnd: (syncPoint: SyncPoint) => void;
};

const useVideoPlaybackStore = create<
  VideoPlaybackState & VideoPlaybackActions,
  [["zustand/immer", never]]
>(
  immer((set) => ({
    isPlaybackActive: false,
    graphCurrentTime: 0,
    syncPointStart: { graph: null, video: null },
    syncPointEnd: { graph: null, video: null },
    setIsPlaybackActive: (isPlaybackActive) =>
      set((state) => {
        state.isPlaybackActive = isPlaybackActive;
      }),
    setGraphCurrentTime: (graphCurrentTime) =>
      set((state) => {
        state.graphCurrentTime = graphCurrentTime;
      }),
    setSyncPointStart: (syncPoint) =>
      set((state) => {
        state.syncPointStart = syncPoint;
      }),
    setSyncPointEnd: (syncPoint) =>
      set((state) => {
        state.syncPointEnd = syncPoint;
      }),
  })),
);

export const useIsPlaybackActive = () =>
  useVideoPlaybackStore((state) => state.isPlaybackActive);
export const useGraphCurrentTime = () =>
  useVideoPlaybackStore((state) => state.graphCurrentTime);
export const useSyncPointStart = () =>
  useVideoPlaybackStore((state) => state.syncPointStart);
export const useSyncPointEnd = () =>
  useVideoPlaybackStore((state) => state.syncPointEnd);
export const useSetIsPlaybackActive = () =>
  useVideoPlaybackStore((state) => state.setIsPlaybackActive);
export const useSetGraphCurrentTime = () =>
  useVideoPlaybackStore((state) => state.setGraphCurrentTime);
export const useSetSyncPointStart = () =>
  useVideoPlaybackStore((state) => state.setSyncPointStart);
export const useSetSyncPointEnd = () =>
  useVideoPlaybackStore((state) => state.setSyncPointEnd);
