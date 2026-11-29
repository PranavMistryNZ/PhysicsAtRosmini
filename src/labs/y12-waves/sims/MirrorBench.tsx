import { OpticalBench } from './OpticalBench';
import { MIRROR_KINDS } from './imageFormation';

export const MirrorBench = () => <OpticalBench kinds={MIRROR_KINDS} label="Ray diagram for a curved mirror" />;
