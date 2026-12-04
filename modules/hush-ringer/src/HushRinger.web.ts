import type { NativeRingerMode } from './HushRinger.types';

const unsupported = async (): Promise<never> => {
  throw new Error('HushRinger is Android-only. Use a development build on Android.');
};

const HushRinger = {
  getRingerMode: async (): Promise<NativeRingerMode> => 'normal',
  setRingerMode: unsupported,
  checkDndAccess: async () => false,
  requestDndAccess: async () => {
    // no-op on web
  },
};

export default HushRinger;
