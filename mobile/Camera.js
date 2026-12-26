// Android e iOS preservam a implementação Expo do TCC.
import { useCameraPermissions } from 'expo-camera';
export { CameraView } from 'expo-camera';

export function useScannerPermission() {
  const [permission, request] = useCameraPermissions();
  return {
    blocked: permission?.canAskAgain === false && !permission.granted,
    canStart: async () => permission?.granted || (await request()).granted,
  };
}
