const BASE = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GATHER_TIMEOUT_MS = 3000;

const iceGathered = pc => new Promise(resolve => {
  if (pc.iceGatheringState === 'complete') return resolve();
  pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && resolve());
  setTimeout(resolve, GATHER_TIMEOUT_MS);
});

async function negotiate(pc, { interactionId, authToken }) {
  await pc.setLocalDescription(await pc.createOffer());
  await iceGathered(pc);
  const res = await fetch(`${BASE}/${interactionId}:webrtc?auth_token=${encodeURIComponent(authToken)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ offer_sdp: pc.localDescription.sdp }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error([data].flat()[0]?.error?.message ?? res.statusText);
  if (!data.answer_sdp) throw new Error(`Unexpected answer fields: ${Object.keys(data)}`);
  await pc.setRemoteDescription({ type: 'answer', sdp: data.answer_sdp });
}

export async function connect({ stream, audio, onEvent, ...session }) {
  const pc = new RTCPeerConnection();
  stream.getTracks().forEach(track => pc.addTrack(track, stream));
  pc.ontrack = ({ track }) => {
    if (track.kind === 'audio') audio.srcObject = new MediaStream([track]);
  };
  const channel = pc.createDataChannel('events');
  channel.onmessage = ({ data }) => onEvent(JSON.parse(data));
  await negotiate(pc, session);
  return {
    send: event => channel.readyState === 'open' && channel.send(JSON.stringify(event)),
    close: () => pc.close(),
  };
}
