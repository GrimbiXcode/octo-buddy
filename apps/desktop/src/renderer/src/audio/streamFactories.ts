/** Plain microphone capture. */
export async function getMicStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({ audio: true });
}

/**
 * System-loopback capture via getDisplayMedia, routed through the main
 * process's setDisplayMediaRequestHandler (audio: 'loopback'). A video track
 * is required by the getDisplayMedia spec even though we only want audio, so
 * it is stopped immediately and excluded from the returned stream.
 *
 * video: false was tried as a way to use the lighter macOS "System Audio
 * Recording Only" TCC permission instead of full Screen Recording, but our
 * pinned Electron 33.4.11 still requires full Screen Recording permission
 * for desktopCapturer.getSources() to succeed (see M1 test protocol notes) --
 * the newer split-permission audio-only path isn't wired up until Electron
 * v39, per Chromium's Core Audio Tap API rollout.
 */
export async function getSystemLoopbackStream(): Promise<MediaStream> {
  const raw = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: true,
  } as DisplayMediaStreamOptions);

  raw.getVideoTracks().forEach((track) => track.stop());

  const audioOnly = new MediaStream(raw.getAudioTracks());
  // eslint-disable-next-line no-console -- temporary M1 spike diagnostics, remove once loopback capture is confirmed working
  console.log(
    "[spike] system loopback audio tracks:",
    audioOnly.getAudioTracks().map((t) => ({ label: t.label, readyState: t.readyState, muted: t.muted })),
  );
  if (audioOnly.getAudioTracks().length === 0) {
    throw new Error(
      "System-Audio-Loopback lieferte keinen Audio-Track. Auf macOS pruefen, ob die " +
        "Bildschirmaufnahme-Berechtigung erteilt wurde; auf Linux ist die Portal-/PipeWire-" +
        "Unterstuetzung fuer Loopback ggf. eingeschraenkt (siehe M1-Testprotokoll).",
    );
  }
  return audioOnly;
}
