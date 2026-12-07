// react-native-background-actions가 쓰는 포그라운드 서비스를 Android 14+ 요구사항에 맞게 선언한다.
// 서비스 유형(dataSync)과 그에 대응하는 권한이 매니페스트에 있어야 서비스를 시작할 수 있다.
const { withAndroidManifest } = require('expo/config-plugins');

const SERVICE = 'com.asterinet.react.bgactions.RNBackgroundActionsTask';
const PERMISSIONS = [
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_DATA_SYNC',
  'android.permission.POST_NOTIFICATIONS',
];

module.exports = function withForegroundService(config) {
  return withAndroidManifest(config, (c) => {
    const manifest = c.modResults.manifest;

    manifest['uses-permission'] = manifest['uses-permission'] ?? [];
    for (const name of PERMISSIONS) {
      if (!manifest['uses-permission'].some((p) => p.$['android:name'] === name)) {
        manifest['uses-permission'].push({ $: { 'android:name': name } });
      }
    }

    const app = manifest.application[0];
    app.service = app.service ?? [];
    const existing = app.service.find((s) => s.$['android:name'] === SERVICE);
    if (existing) {
      existing.$['android:foregroundServiceType'] = 'dataSync';
    } else {
      app.service.push({ $: { 'android:name': SERVICE, 'android:foregroundServiceType': 'dataSync', 'android:exported': 'false' } });
    }
    return c;
  });
};
