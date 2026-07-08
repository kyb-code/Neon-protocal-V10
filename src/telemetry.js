// telemetry.js — lightweight live-session beacons over the same public MQTT broker.
// Players publish "what I'm doing right now" to a shared topic; the admin console
// subscribes to watch every active game in real time. Fire-and-forget, best-effort.
const TOPIC = 'neonproto/telemetry/v1';
const BROKER = 'wss://broker.emqx.io:8084/mqtt';

// ---- publisher: runs while a player is in a game ----
export class TelemetryPublisher {
  constructor() {
    this.client = null;
    this.timer = null;
    this.getBeacon = null;
  }
  start(getBeacon) {
    if (typeof window.mqtt === 'undefined') return;
    this.getBeacon = getBeacon;
    if (this.client) { this._tick(); return; }
    try {
      this.client = window.mqtt.connect(BROKER, {
        clientId: 'nptel_' + Math.random().toString(36).slice(2, 10),
        clean: true, keepalive: 30, reconnectPeriod: 4000, connectTimeout: 8000,
      });
      this.client.on('connect', () => this._tick());
    } catch (e) { /* ignore */ }
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => this._tick(), 3000);
  }
  _tick() {
    if (!this.client || !this.getBeacon) return;
    const b = this.getBeacon();
    if (!b) return;
    try { this.client.publish(TOPIC, JSON.stringify(b), { qos: 0 }); } catch (e) { /* ignore */ }
  }
  stop() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.getBeacon = null;
    // keep the connection warm briefly then drop
    const c = this.client; this.client = null;
    if (c) { try { setTimeout(() => c.end(true), 500); } catch (e) {} }
  }
}

// ---- subscriber: the admin console watches all beacons ----
export class TelemetryWatcher {
  constructor(onUpdate) {
    this.client = null;
    this.sessions = new Map(); // id -> {beacon, at}
    this.onUpdate = onUpdate;
    this.sweep = null;
  }
  start() {
    if (typeof window.mqtt === 'undefined') return;
    try {
      this.client = window.mqtt.connect(BROKER, {
        clientId: 'npwatch_' + Math.random().toString(36).slice(2, 10),
        clean: true, keepalive: 30, reconnectPeriod: 4000, connectTimeout: 8000,
      });
      this.client.on('connect', () => this.client.subscribe(TOPIC, { qos: 0 }));
      this.client.on('message', (topic, payload) => {
        let b; try { b = JSON.parse(payload.toString()); } catch (e) { return; }
        if (!b || !b.id) return;
        this.sessions.set(b.id, { beacon: b, at: performance.now() });
        this._emit();
      });
    } catch (e) { /* ignore */ }
    // expire sessions we haven't heard from in ~8s
    this.sweep = setInterval(() => {
      const now = performance.now();
      let changed = false;
      for (const [id, s] of this.sessions) {
        if (now - s.at > 8000) { this.sessions.delete(id); changed = true; }
      }
      if (changed) this._emit();
    }, 2000);
  }
  _emit() {
    if (this.onUpdate) this.onUpdate([...this.sessions.values()].map((s) => s.beacon));
  }
  stop() {
    if (this.sweep) { clearInterval(this.sweep); this.sweep = null; }
    const c = this.client; this.client = null;
    if (c) { try { c.end(true); } catch (e) {} }
  }
}

// ============================================================================
// LIVE SYNC — cross-device realtime data over MQTT retained messages.
//   · rank/v2/{id} : each player's best record (retained → new clients get all)
//   · reg/v2/{id}  : account registry {id, created, seen} (retained)
// Retained messages make the public broker act like a tiny shared database:
// publish once, and every subscriber — now or later — receives the latest copy.
// ============================================================================
const LIVE_PREFIX = 'neonproto/live/v2/';
let liveClient = null;

function liveMqtt() {
  if (typeof window === 'undefined' || typeof window.mqtt === 'undefined') return null;
  if (liveClient) return liveClient;
  try {
    liveClient = window.mqtt.connect(BROKER, {
      clientId: 'nplive_' + Math.random().toString(36).slice(2, 10),
      clean: true, keepalive: 45, reconnectPeriod: 5000, connectTimeout: 8000,
    });
  } catch (e) { liveClient = null; }
  return liveClient;
}

export const LiveSync = {
  // publish (retained) — fire and forget
  publish(kind, id, obj) {
    const c = liveMqtt();
    if (!c) return;
    const doPub = () => {
      try { c.publish(LIVE_PREFIX + kind + '/' + encodeURIComponent(id), JSON.stringify(obj), { qos: 0, retain: true }); } catch (e) { /* */ }
    };
    if (c.connected) doPub(); else c.once ? c.once('connect', doPub) : c.on('connect', doPub);
  },

  // subscribe to every record of a kind; onItem fires for each retained record
  // and again whenever someone publishes an update — that's the "realtime" part.
  collect(kind, onItem) {
    const c = liveMqtt();
    if (!c) return () => {};
    const topic = LIVE_PREFIX + kind + '/+';
    const handler = (t, payload) => {
      if (!t.startsWith(LIVE_PREFIX + kind + '/')) return;
      try { onItem(JSON.parse(payload.toString())); } catch (e) { /* */ }
    };
    c.on('message', handler);
    const sub = () => { try { c.subscribe(topic, { qos: 0 }); } catch (e) { /* */ } };
    if (c.connected) sub(); else c.on('connect', sub);
    // returns a stopper — screens call it when they close
    return () => { try { c.unsubscribe(topic); c.removeListener('message', handler); } catch (e) { /* */ } };
  },
};
