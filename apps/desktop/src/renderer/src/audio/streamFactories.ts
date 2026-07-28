/** Plain microphone capture. */
export async function getMicStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({ audio: true });
}

/**
 * navigator.mediaDevices.enumerateDevices() only returns real device labels
 * once the page has been granted at least one audio/video permission in this
 * session -- otherwise every label is "" for privacy. Requesting (and
 * immediately releasing) a throwaway mic stream unlocks labels so BlackHole
 * can actually be found by name.
 */
async function ensureDeviceLabelsVisible(): Promise<void> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const hasLabels = devices.some((device) => device.kind === "audioinput" && device.label !== "");
  if (hasLabels) return;
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  stream.getTracks().forEach((track) => track.stop());
}

/**
 * Looks for an installed BlackHole virtual audio device (the macOS
 * system-audio-loopback fallback chosen after getDisplayMedia({audio:
 * 'loopback'}) turned out to be blocked by a TCC/code-signing issue -- see
 * the architecture plan's "Update nach M1-Hardwaretest" section). Returns
 * null if it isn't installed yet.
 */
export async function findBlackHoleInputDevice(): Promise<MediaDeviceInfo | null> {
  await ensureDeviceLabelsVisible();
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.find((device) => device.kind === "audioinput" && /blackhole/i.test(device.label)) ?? null;
}

/**
 * System-audio capture via a BlackHole input device: the user routes their
 * system output through a Multi-Output Device (BlackHole + real
 * speakers/headphones) in Audio MIDI Setup, and this just records whatever
 * arrives on the BlackHole input -- a plain getUserMedia call, no
 * getDisplayMedia/Screen-Recording entitlement involved. Echo
 * cancellation/noise suppression/AGC are disabled since this is a line
 * signal, not a microphone, and that processing would degrade it.
 */
export async function getSystemLoopbackStreamViaBlackHole(deviceId: string): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: {
      deviceId: { exact: deviceId },
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  });
}

/**
 * System-loopback capture via getDisplayMedia, routed through the main
 * process's setDisplayMediaRequestHandler (audio: 'loopback'). A video track
 * is required by the getDisplayMedia spec even though we only want audio, so
 * it is stopped immediately and excluded from the returned stream.
 *
 * On macOS this path is currently blocked (see findBlackHoleInputDevice's
 * doc comment) -- it's kept here for Windows/Linux, where getDisplayMedia
 * loopback is still the planned approach and hasn't been tested on real
 * hardware yet.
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
      "System-Audio-Loopback lieferte keinen Audio-Track. Auf Linux ist die Portal-/PipeWire-" +
        "Unterstuetzung fuer Loopback ggf. eingeschraenkt (siehe M1-Testprotokoll).",
    );
  }
  return audioOnly;
}
