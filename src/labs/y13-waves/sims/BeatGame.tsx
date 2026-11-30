import Button from '@mui/material/Button';
import { useEffect, useRef, useState } from 'react';
import { ControlBar, Readout } from '../../../simulation/controls';
import { clear, line } from '../../../simulation/drawing';
import { palette } from '../../../simulation/palette';
import { drawRichText } from '../../../simulation/richText';
import { SimulationCanvas, type CanvasFrame } from '../../../simulation/SimulationCanvas';
import { dot, polyline } from './canvasKit';
import { REFERENCE_FREQUENCY, envelopeAt, isLampOn, newBeatString } from './beatsMaths';

const SIDE = 10;
const CARRIER_CYCLES = 70;
const CARRIER_RATE = 8;
const WINDOW = 1;
const LISTEN_SECONDS = 4;
const LISTEN_GAIN = 0.12;
const SILENT_GAIN = 0.0001;

type Game = { readonly frequency: number; readonly fewestMoves: number; readonly moves: number; readonly isRevealed: boolean };

const startGame = (): Game => ({ ...newBeatString(Math.random), moves: 0, isRevealed: false });

const drawGame = ({ context, width, height }: CanvasFrame, beat: number, seconds: number) => {
  clear(context, width, height);
  const mid = height / 2;
  const amplitude = height * 0.2;
  const span = width - 2 * SIDE;
  const at = (i: number) => seconds - WINDOW + (i / span) * WINDOW;

  line(context, SIDE, mid, width - SIDE, mid, palette.grid, 1);
  polyline(
    context,
    Array.from({ length: span + 1 }, (_, i) => [SIDE + i, mid - 2 * amplitude * envelopeAt(beat, at(i)) * Math.sin(2 * Math.PI * CARRIER_CYCLES * (i / span) + seconds * CARRIER_RATE)] as const),
    palette.orange,
    1.4,
  );
  context.setLineDash([4, 4]);
  for (const sign of [1, -1]) polyline(context, Array.from({ length: Math.floor(span / 2) + 1 }, (_, k) => [SIDE + 2 * k, mid - sign * 2 * amplitude * envelopeAt(beat, at(2 * k))] as const), palette.yellow, 1);
  context.setLineDash([]);
  drawRichText(context, 'resultant over the last 1 s (carrier slowed for display)', 12, 16, palette.ink, 12, 'left');
  drawRichText(context, 'now →', width - 52, height - 8, palette.ink, 12, 'left');
  drawRichText(context, 'beat lamp: flashes once per beat', 12, height - 8, palette.muted, 11, 'left');
  dot(context, width - 24, 18, 8, isLampOn(beat, seconds) ? palette.yellow : palette.grid);
};

export const BeatGame = () => {
  const [game, setGame] = useState(startGame);
  const [audioMessage, setAudioMessage] = useState('');
  const seconds = useRef(0);
  const audio = useRef<{ context: AudioContext; oscillators: OscillatorNode[] }>(undefined);
  const beat = Math.abs(game.frequency - REFERENCE_FREQUENCY);
  const isInTune = beat === 0;

  const retune = (change: number) => setGame((old) => ({ ...old, frequency: old.frequency + change, moves: old.moves + 1 }));

  const openAudio = () => {
    try {
      audio.current ??= { context: new AudioContext(), oscillators: [] };
    } catch {
      setAudioMessage("Audio isn't available in this browser.");
    }

    return audio.current;
  };

  const listen = () => {
    const sound = openAudio();
    if (!sound) return;

    const { context } = sound;
    const now = context.currentTime;
    void context.resume();
    for (const oscillator of sound.oscillators) oscillator.stop();

    const gain = context.createGain();
    gain.gain.setValueAtTime(SILENT_GAIN, now);
    gain.gain.exponentialRampToValueAtTime(LISTEN_GAIN, now + 0.05);
    gain.gain.setValueAtTime(LISTEN_GAIN, now + LISTEN_SECONDS - 0.4);
    gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, now + LISTEN_SECONDS);
    gain.connect(context.destination);
    sound.oscillators = [REFERENCE_FREQUENCY, game.frequency].map((frequency) => {
      const oscillator = context.createOscillator();
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      oscillator.start();
      oscillator.stop(now + LISTEN_SECONDS);

      return oscillator;
    });
    setAudioMessage('');
  };

  // The sounding string follows the game: retune a note that is already playing.
  useEffect(() => {
    const second = audio.current?.oscillators[1];
    if (second) second.frequency.value = game.frequency;
  }, [game.frequency]);

  useEffect(
    () => () => {
      const sound = audio.current;
      if (!sound) return;

      for (const oscillator of sound.oscillators) oscillator.stop();
      void sound.context.close();
      audio.current = undefined;
    },
    [],
  );

  return (
    <div>
      <SimulationCanvas
        label="Superposition of reference and string waves showing beat envelope"
        height={{ wide: 200, narrow: 200 }}
        onAdvance={(delta) => (seconds.current += delta)}
        onDraw={(frame) => drawGame(frame, beat, seconds.current)}
      />
      <ControlBar>
        <div>
          <Button variant="contained" onClick={() => retune(1)}>
            Tighten (+)
          </Button>{' '}
          <Button variant="contained" onClick={() => retune(-1)}>
            Loosen (−)
          </Button>
        </div>
        <div>
          <Button variant="outlined" onClick={listen}>
            🔊 Listen
          </Button>{' '}
          <Button variant="outlined" onClick={() => setGame(startGame())}>
            New string
          </Button>{' '}
          <Button variant="outlined" onClick={() => setGame((old) => ({ ...old, isRevealed: true }))}>
            Reveal
          </Button>
        </div>
        <Readout aria-live="polite">
          {isInTune ? (
            <>
              <strong>In tune!</strong> No beats. You took {game.moves} move{game.moves === 1 ? '' : 's'} (fewest possible: {game.fewestMoves}).
            </>
          ) : (
            <>
              Beat frequency: <strong>{beat} Hz</strong> (beat period {(1 / beat).toFixed(2)} s)
              <br />
              So the string is {REFERENCE_FREQUENCY - beat} Hz or {REFERENCE_FREQUENCY + beat} Hz. Which?
            </>
          )}
          <br />
          Moves: {game.moves}
          {isInTune && ` · pitch heard ${REFERENCE_FREQUENCY} Hz`}
          {game.isRevealed && (
            <>
              <br />
              <small>String is at {game.frequency} Hz.</small>
            </>
          )}
          {audioMessage && (
            <>
              <br />
              <small>{audioMessage}</small>
            </>
          )}
        </Readout>
      </ControlBar>
    </div>
  );
};
