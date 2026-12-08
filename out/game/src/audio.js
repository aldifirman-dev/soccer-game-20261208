export function createAudio() {
  let context = null, muted = false, started = false;
  const ensure = () => {
    if (!context) context = new AudioContext();
    if (context.state === "suspended") context.resume();
    started = true;
  };
  function tone(freq, duration, type = "sine", gain = .06, endFreq = freq) {
    if (muted || !context || !started) return;
    const now = context.currentTime, osc = context.createOscillator(), amp = context.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now); osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    amp.gain.setValueAtTime(gain, now); amp.gain.exponentialRampToValueAtTime(.001, now + duration);
    osc.connect(amp); amp.connect(context.destination); osc.start(now); osc.stop(now + duration);
  }
  function noise(duration = .45, volume = .1) {
    if (muted || !context || !started) return;
    const length = Math.floor(context.sampleRate * duration), buffer = context.createBuffer(1, length, context.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource(), gain = context.createGain(), filter = context.createBiquadFilter();
    source.buffer = buffer; filter.type = "lowpass"; filter.frequency.value = 1700;
    gain.gain.value = volume; source.connect(filter); filter.connect(gain); gain.connect(context.destination); source.start();
  }
  function play(event) {
    if (event === "kick") { tone(115, .09, "triangle", .13, 49); noise(.055, .045); }
    if (event === "whistle") { tone(1550, .35, "sine", .055, 1120); tone(1860, .27, "sine", .035, 1430); }
    if (event === "goal") {
      tone(310, .7, "sawtooth", .075, 115); tone(470, .95, "triangle", .055, 250);
      noise(1.7, .14); for (let i = 0; i < 5; i++) setTimeout(() => tone(480 + i * 115, .3, "sine", .035, 700 + i * 100), i * 75);
    }
    if (event === "click") tone(640, .045, "sine", .025, 480);
  }
  return {
    unlock() { ensure(); },
    play,
    setMuted(value) { muted = value; },
    get muted() { return muted; }
  };
}
