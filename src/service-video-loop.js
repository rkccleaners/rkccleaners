export function startServiceVideoLoop(video) {
  if (!video.requestVideoFrameCallback) return () => {};

  const buffer = video.cloneNode(true);
  buffer.classList.add('is-loop-standby');
  buffer.removeAttribute('aria-label');
  buffer.setAttribute('aria-hidden', 'true');
  buffer.muted = true;
  buffer.preload = 'auto';
  buffer.defaultPlaybackRate = video.playbackRate;
  video.after(buffer);
  buffer.load();

  let playing = video;
  let standby = buffer;
  let stopped = false;
  let switching = false;
  let frame;
  let incomingFrame;

  function checkFrame(_, { mediaTime }) {
    if (stopped) return;
    const remaining = (playing.duration - mediaTime) / playing.playbackRate;
    if (
      remaining <= 0.12 &&
      standby.readyState >= 3 &&
      !standby.seeking &&
      !switching
    ) {
      switching = true;
      standby
        .play()
        .then(() => {
          if (stopped) return;
          // Keep the last layer visible until the preloaded beginning is rendered.
          incomingFrame = standby.requestVideoFrameCallback(() => {
            if (stopped) return;
            playing.cancelVideoFrameCallback(frame);
            playing.classList.add('is-loop-standby');
            standby.classList.remove('is-loop-standby');
            playing.pause();
            playing.currentTime = 0;
            [playing, standby] = [standby, playing];
            switching = false;
            frame = playing.requestVideoFrameCallback(checkFrame);
          });
        })
        .catch(() => {
          switching = false;
        });
    }
    frame = playing.requestVideoFrameCallback(checkFrame);
  }
  frame = playing.requestVideoFrameCallback(checkFrame);

  return () => {
    stopped = true;
    playing.cancelVideoFrameCallback(frame);
    if (incomingFrame !== undefined)
      standby.cancelVideoFrameCallback(incomingFrame);
    video.pause();
    buffer.pause();
    buffer.remove();
    video.classList.remove('is-loop-standby');
  };
}
