/** Plain microphone capture. */
export async function getMicStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({ audio: true });
}

/**
 * System-loopback capture via getDisplayMedia, routed through the main
 * process's setDisplayMediaRequestHandler (audio: 'loopback'). A video track
 * is required by the getDisplayMedia spec even though we only want audio, so
 * it is stopped immediately and excluded from the returned stream.
 */
export async function getSystemLoopbackStream(): Promise<MediaStream> {
  const raw = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: true,
  } as DisplayMediaStreamOptions);

  raw.getVideoTracks().forEach((track) => track.stop());

  const audioOnly = new MediaStream(raw.getAudioTracks());
  if (audioOnly.getAudioTracks().length === 0) {
    throw new Error(
      "System-Audio-Loopback lieferte keinen Audio-Track. Auf macOS pruefen, ob die " +
        "Bildschirmaufnahme-Berechtigung erteilt wurde; auf Linux ist die Portal-/PipeWire-" +
        "Unterstuetzung fuer Loopback ggf. eingeschraenkt (siehe M1-Testprotokoll).",
    );
  }
  return audioOnly;
}
