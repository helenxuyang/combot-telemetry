import { useCallback, useEffect, useRef, useState } from "react";
import { styled } from "styled-components";
import { EscId } from "../../../robot";
import { useRobot } from "../../../robotStore";
import {
  ButtonsHolder,
  CondensedButton,
  SelectableCondensedButton,
  WarningText,
} from "../../../styles";
import {
  BrettZoneRecording,
  getFightRecordings,
} from "../../brettZone/brettZoneUtils";
import { findClosestTimestampFromRobot } from "../playbackUtils";
import {
  useIsPlaybackActive,
  useSetGraphCurrentTime,
  useSetIsPlaybackActive,
  useSetSyncPointEnd,
  useSetSyncPointStart,
  useSyncPointEnd,
  useSyncPointStart,
} from "../videoPlaybackStore";
import { DrivePlayback } from "./DrivePlayback";
import { InputPlayback } from "./InputPlayback";

const SyncPointHolder = styled.div<{ $isSelecting: boolean }>`
  display: flex;
  justify-content: center;
  gap: 8px;

  span {
    font-style: ${({ $isSelecting }) => ($isSelecting ? "italic" : "normal")};
    text-underline-offset: 4px;
    text-decoration: ${({ $isSelecting }) =>
      $isSelecting ? "underline dotted" : "none"};
  }
`;

const InputPlaybackHolder = styled.div`
  display: flex;
  gap: 24px;
  margin: 16px;
`;

export const VideoPlayback = () => {
  const robot = useRobot();

  const videoRef = useRef<HTMLVideoElement>(null);
  const [brettZoneUrl, setBrettZoneUrl] = useState<string | undefined>(
    undefined,
  );
  const [brettZoneRecordings, setBrettZoneRecordings] = useState<
    BrettZoneRecording[]
  >([]);
  const [selectedRecordingIndex, setSelectedRecordingIndex] = useState<
    number | null
  >(null);
  const [videoSrc, setVideoSrc] = useState<string | undefined>(undefined); // "https://nhrl-matches.us-east-1.linodeobjects.com/proxy/Cage-8-Overhead-High-2026-09-12_23-23-55.585_360p.mp4"
  const syncPointStart = useSyncPointStart();
  const setSyncPointStart = useSetSyncPointStart();
  const [isSelectingSyncPointStart, setIsSelectingSyncPointStart] =
    useState<boolean>(false);
  const syncPointEnd = useSyncPointEnd();
  const setSyncPointEnd = useSetSyncPointEnd();
  const [isSelectingSyncPointEnd, setIsSelectingSyncPointEnd] =
    useState<boolean>(false);
  const [graphSelectedTime, setGraphSelectedTime] = useState<number | null>(
    null,
  );
  const [videoCurrentTime, setVideoCurrentTime] = useState<number | null>(0);

  const isPlaybackActive = useIsPlaybackActive();
  const setIsPlaybackActive = useSetIsPlaybackActive();
  const setGraphCurrentTime = useSetGraphCurrentTime();
  const playbackAnimationFrameRef = useRef<number>(null);

  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleVideoPlay = useCallback(() => {
    if (videoRef.current) {
      const videoCurrent = videoRef.current.currentTime;

      // TODO handle case where only have one sync point

      const { video: videoStart, graph: graphStart } = syncPointStart;
      const { video: videoEnd, graph: graphEnd } = syncPointEnd;

      if (
        !isSelectingSyncPointStart &&
        !isSelectingSyncPointEnd &&
        videoEnd !== null &&
        videoStart !== null &&
        graphEnd !== null &&
        graphStart !== null
      ) {
        const videoRange = videoEnd - videoStart;
        const graphRange = graphEnd - graphStart;

        const graphCurrent =
          graphStart + ((videoCurrent - videoStart) * graphRange) / videoRange;
        console.log({ graphCurrent });
        setGraphCurrentTime(graphCurrent);
        console.log(graphCurrent);
        setIsPlaybackActive(true);
        playbackAnimationFrameRef.current =
          requestAnimationFrame(handleVideoPlay);
      } else {
        if (videoRef.current.paused) {
          videoRef.current.play();
        }
      }
    }
  }, [syncPointStart, syncPointEnd]);

  useEffect(() => {
    if (isPlaybackActive) {
      playbackAnimationFrameRef.current =
        requestAnimationFrame(handleVideoPlay);
    }

    return () => {
      if (playbackAnimationFrameRef.current) {
        cancelAnimationFrame(playbackAnimationFrameRef.current);
      }
    };
  }, [isPlaybackActive]);

  useEffect(() => {
    const handleClickPoint = (event: Event) => {
      const clickPointEvent = event as CustomEvent;
      setGraphSelectedTime(clickPointEvent.detail.timestamp / 1000);
    };
    window.addEventListener("clickPoint", handleClickPoint);
    return () => {
      window.removeEventListener("clickPoint", handleClickPoint);
    };
  }, []);

  useEffect(() => {
    const handleVideoTimeUpdate = () => {
      setVideoCurrentTime(videoRef.current?.currentTime ?? 0);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (videoRef.current) {
        const approxFrameMs = 16 / 1000;
        if (event.key === ",") {
          videoRef.current.currentTime = Math.max(
            0,
            videoRef.current.currentTime - approxFrameMs,
          );
        } else if (event.key === ".") {
          videoRef.current.currentTime = Math.min(
            videoRef.current.duration,
            videoRef.current.currentTime + approxFrameMs,
          );
        }
      }
    };

    videoRef.current?.addEventListener("play", handleVideoPlay);
    videoRef.current?.addEventListener("timeupdate", handleVideoTimeUpdate);
    window.addEventListener("keydown", handleKey, true);
    return () => {
      videoRef.current?.removeEventListener("play", handleVideoPlay);
      videoRef.current?.removeEventListener(
        "timeupdate",
        handleVideoTimeUpdate,
      );
      window.removeEventListener("keydown", handleKey, true);
    };
  }, [isSelectingSyncPointStart, isSelectingSyncPointEnd]);

  const onSelectCamera = (camera: string, index: number) => {
    if (!robot) {
      return;
    }
    setSelectedRecordingIndex(index);
    const recording = brettZoneRecordings.filter(
      (recording) => recording.camera === camera,
    )[0];
    if (!recording) {
      setErrorMessage("Could not import selected video");
      return;
    }
    const src = recording.proxy720;
    setVideoSrc(src);
    if (recording.timeline.fightStart) {
      setSyncPointStart({
        graph:
          findClosestTimestampFromRobot(recording.fightStartUnix, robot) / 1000,
        video: recording.timeline.fightStart,
      });
    }
    if (recording.timeline.fightEnd) {
      setSyncPointEnd({
        graph:
          findClosestTimestampFromRobot(recording.fightEndUnix, robot) / 1000,
        video: recording.timeline.fightEnd,
      });
    }
  };

  // TODO: make configurable
  const inputPlaybackEscIds: EscId[] = ["2", "3"];

  if (!robot) {
    return null;
  }

  return (
    <>
      <h2>Video Playback</h2>
      {errorMessage && <WarningText>ERROR: {errorMessage}</WarningText>}
      <strong>BrettZone URL</strong>
      <input
        value={brettZoneUrl ?? ""}
        onChange={async (e) => {
          const brettZoneUrl = e.target.value;
          setBrettZoneUrl(brettZoneUrl);
        }}
      />
      <CondensedButton
        onClick={async () => {
          try {
            if (!brettZoneUrl) {
              return;
            }
            const recordings = await getFightRecordings(brettZoneUrl);
            setBrettZoneRecordings(recordings);
            setErrorMessage("");
          } catch (e) {
            console.log(e);
            setErrorMessage(
              "Could not parse automatically load info from BrettZone page, enter a video URL instead",
            );
          }
        }}
      >
        Import
      </CondensedButton>
      {brettZoneRecordings && (
        <>
          <strong>Camera</strong>
          <ButtonsHolder>
            {brettZoneRecordings.map((recording, index) => (
              <SelectableCondensedButton
                onClick={() => onSelectCamera(recording.camera, index)}
                $isSelected={index === selectedRecordingIndex}
              >
                {recording.camera}
              </SelectableCondensedButton>
            ))}
          </ButtonsHolder>
        </>
      )}
      <strong>Sync Points</strong>
      {[
        {
          name: "START",
          point: syncPointStart,
          setter: setSyncPointStart,
          isSelecting: isSelectingSyncPointStart,
          setIsSelecting: setIsSelectingSyncPointStart,
        },
        {
          name: "END",
          point: syncPointEnd,
          setter: setSyncPointEnd,
          isSelecting: isSelectingSyncPointEnd,
          setIsSelecting: setIsSelectingSyncPointEnd,
        },
      ].map(({ name, point, setter, isSelecting, setIsSelecting }) => {
        const graphTime =
          (isSelecting ? graphSelectedTime : point.graph)?.toFixed(3) ?? "none";
        const videoTime =
          (isSelecting ? videoCurrentTime : point.video)?.toFixed(3) ?? "none";
        return (
          <SyncPointHolder $isSelecting={isSelecting} key={name}>
            <span>{`${name}: 📈 ${graphTime} | 🎥 ${videoTime}`}</span>
            {!isSelecting && (
              <CondensedButton
                onClick={() => {
                  if (videoRef.current) {
                    if (point.video) {
                      videoRef.current.currentTime = point.video;
                    }
                    setIsPlaybackActive(true);
                    if (point.graph) {
                      setGraphSelectedTime(point.graph);
                    }
                  }
                }}
              >
                Jump
              </CondensedButton>
            )}

            {isSelecting ? (
              <>
                <CondensedButton
                  onClick={() => {
                    setter({
                      graph: graphSelectedTime,
                      video: videoCurrentTime,
                    });
                    setIsSelecting(false);
                  }}
                >
                  Save
                </CondensedButton>
                <CondensedButton
                  onClick={() => {
                    setIsSelecting(false);
                  }}
                >
                  Cancel
                </CondensedButton>
              </>
            ) : (
              <CondensedButton
                onClick={() => {
                  setIsSelecting(true);
                  setIsPlaybackActive(false);
                }}
              >
                Edit
              </CondensedButton>
            )}
          </SyncPointHolder>
        );
      })}
      <video ref={videoRef} width="100%" src={videoSrc} controls />
      <CondensedButton onClick={() => setIsPlaybackActive(!isPlaybackActive)}>
        {isPlaybackActive ? "Disable" : "Enable"} playback
      </CondensedButton>
      <InputPlaybackHolder>
        <DrivePlayback />
        {inputPlaybackEscIds.map((id) => (
          <InputPlayback escId={id} />
        ))}
      </InputPlaybackHolder>
    </>
  );
};
