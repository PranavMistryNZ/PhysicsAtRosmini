import { OpticalBench } from './OpticalBench';
import { LENS_KINDS } from './imageFormation';

export const LensBench = () => <OpticalBench kinds={LENS_KINDS} label="Ray diagram for a lens" />;
