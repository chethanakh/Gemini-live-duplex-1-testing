import { createSession } from './api.js';
import { getMic, setMuted, stopStream } from './media.js';
import { connect } from './rtc.js';
import { createTranscript } from './transcript.js';

const $ = id => document.getElementById(id);
const audio = $('audio');
const toggle = $('toggle');
const mute = $('mute');
const transcript = createTranscript($('transcript'));
let call = null;

const setStatus = text => { $('status').textContent = text; };

const handlers = {
  'interaction.connected': () => setStatus('Live'),
  'interaction.status_update': ({ status }) => status && setStatus(status),
  'interaction.requires_reconnection': () => reconnect().catch(fail),
  'interaction.completed': () => teardown('Ended'),
  'output.transcript.start': transcript.start,
  'output.transcript.delta': transcript.delta,
  error: ({ error }) => setStatus(`Error: ${error?.message}`),
};

function onEvent(event) {
  const type = event.event_type ?? event.type;
  console.debug(type, event);
  handlers[type]?.(event);
}

const open = (session, stream) => connect({ ...session, stream, audio, onEvent });

function render() {
  toggle.textContent = call ? 'End' : 'Start';
  mute.disabled = !call;
  mute.textContent = call?.muted ? 'Unmute' : 'Mute';
}

async function start() {
  setStatus('Connecting…');
  transcript.clear();
  const [session, stream] = await Promise.all([createSession(), getMic()]);
  call = { session, stream, muted: false, link: null };
  render();
  call.link = await open(session, stream);
}

async function reconnect() {
  setStatus('Reconnecting…');
  call.link.close();
  call.link = await open(call.session, call.stream);
}

function teardown(status) {
  setStatus(status);
  if (!call) return;
  call.link?.close();
  stopStream(call.stream);
  call = null;
  render();
}

const fail = err => teardown(`Error: ${err.message}`);

function end() {
  call?.link?.send({ event_type: 'interaction.complete' });
  teardown('Ended');
}

toggle.onclick = () => (call ? end() : start().catch(fail));

mute.onclick = () => {
  call.muted = !call.muted;
  setMuted(call.stream, call.muted);
  render();
};
