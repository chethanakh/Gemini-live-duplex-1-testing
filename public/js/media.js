export const getMic = () => navigator.mediaDevices.getUserMedia({
  audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
});

export const stopStream = stream => stream.getTracks().forEach(track => track.stop());

export function setMuted(stream, muted) {
  stream.getAudioTracks().forEach(track => { track.enabled = !muted; });
}
