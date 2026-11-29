import Box from '@mui/material/Box';
import { useState } from 'react';
import { usePersistentState } from '../../progress/usePersistentState';
import { NO_COMPLETED, parseCompleted } from './completed';
import { FormulaSidebar } from './FormulaSidebar';
import type { RearrangeFormula } from './formulas';
import { formulaAfter, formulasIn, formulaToStart, type StandardChoice } from './selection';
import { TaskCard } from './TaskCard';

export type RearrangeTrainerProps = {
  /** The lab's full saved key, for example 'y12waves-rr-done'. */
  readonly storageKey: string;
  readonly startingStandard: StandardChoice;
};

/** The formula and variable being worked on. A new serial starts a fresh card even for the same formula. */
type Task = { readonly formula: RearrangeFormula; readonly target: string; readonly serial: number };

/** The formula rearranging task sheet. Saves each formula the student gets right under `storageKey`. */
export const RearrangeTrainer = ({ storageKey, startingStandard }: RearrangeTrainerProps) => {
  const [completed, setCompleted] = usePersistentState(storageKey, parseCompleted, NO_COMPLETED);
  const [standard, setStandard] = useState(startingStandard);
  const [task, setTask] = useState<Task>(() => {
    const formula = formulaToStart(formulasIn(startingStandard), completed);

    return { formula, target: formula.target, serial: 0 };
  });
  const formulas = formulasIn(standard);

  const open = (formula: RearrangeFormula, target = formula.target) => setTask((current) => ({ formula, target, serial: current.serial + 1 }));

  const chooseStandard = (chosen: StandardChoice) => {
    setStandard(chosen);
    open(formulaToStart(formulasIn(chosen), completed));
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '240px minmax(0, 1fr)' }, gap: 2, alignItems: 'start' }}>
      <FormulaSidebar
        standard={standard}
        formulas={formulas}
        currentId={task.formula.id}
        completed={completed}
        onStandard={chooseStandard}
        onOpen={open}
        onReset={() => setCompleted({})}
      />
      <TaskCard
        serial={task.serial}
        formula={task.formula}
        target={task.target}
        position={`${formulas.indexOf(task.formula) + 1} of ${formulas.length}`}
        onTarget={(target) => open(task.formula, target)}
        onNext={() => open(formulaAfter(formulas, task.formula))}
        onSolved={() => setCompleted((current) => ({ ...current, [task.formula.id]: true }))}
      />
    </Box>
  );
};
