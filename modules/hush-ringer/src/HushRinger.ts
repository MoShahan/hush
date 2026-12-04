import { NativeModule, requireNativeModule } from 'expo';

import type { NativeRingerMode } from './HushRinger.types';

declare class HushRingerModule extends NativeModule {
  getRingerMode(): Promise<NativeRingerMode>;
  setRingerMode(mode: NativeRingerMode): Promise<NativeRingerMode>;
  checkDndAccess(): Promise<boolean>;
  requestDndAccess(): Promise<void>;
}

export default requireNativeModule<HushRingerModule>('HushRinger');
