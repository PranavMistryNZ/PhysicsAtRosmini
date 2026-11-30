import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { ControlBar, Readout, SliderControl } from '../../../simulation/controls';
import { pairSolution } from './dopplerMaths';

const KMH_PER_MS = 3.6;

export const PairSolver = () => {
  const [approaching, setApproaching] = useState(540);
  const [receding, setReceding] = useState(470);
  const [soundSpeed, setSoundSpeed] = useState(340);
  const { sourceSpeed, frequency } = pairSolution(approaching, receding, soundSpeed);

  return (
    <ControlBar>
      <SliderControl label="Frequency heard approaching" value={approaching} text={`${approaching} Hz`} min={300} max={1200} step={1} onChange={setApproaching} />
      <SliderControl label="Frequency heard receding" value={receding} text={`${receding} Hz`} min={250} max={1100} step={1} onChange={setReceding} />
      <SliderControl label="Speed of sound" value={soundSpeed} text={`${soundSpeed} m/s`} min={320} max={360} step={1} onChange={setSoundSpeed} />
      <Readout aria-live="polite">
        {approaching <= receding ? (
          <>
            The approaching frequency must be <strong>higher</strong> than the receding one. Adjust the sliders.
          </>
        ) : (
          <>
            <MathText>{`$\\frac{f'_a}{f'_r} = ${(approaching / receding).toFixed(4)} = \\frac{v + v_s}{v - v_s}$`}</MathText>
            <br />
            <MathText>{"$v_s = \\frac{v(f'_a - f'_r)}{f'_a + f'_r} =$"}</MathText> <strong>{sourceSpeed.toFixed(1)} m s⁻¹</strong> ({(sourceSpeed * KMH_PER_MS).toFixed(0)} km h⁻¹)
            <br />
            <MathText>{"Emitted $f = \\frac{f'_a(v - v_s)}{v} =$"}</MathText> <strong>{frequency.toFixed(1)} Hz</strong>
            <br />
            Average would give {((approaching + receding) / 2).toFixed(1)} Hz ✗{sourceSpeed > soundSpeed && <><br /><small>Supersonic: this model no longer applies.</small></>}
          </>
        )}
      </Readout>
    </ControlBar>
  );
};
