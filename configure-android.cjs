const fs=require('fs');
const file='android/app/src/main/AndroidManifest.xml';let s=fs.readFileSync(file,'utf8');s=s.replace('<application','<application android:appCategory="game"').replace('<activity','<activity android:screenOrientation="portrait"');fs.writeFileSync(file,s);
const gradle='android/app/build.gradle';s=fs.readFileSync(gradle,'utf8').replace(/versionCode \d+/,'versionCode 200').replace(/versionName "[^"]+"/,'versionName "2.0.0"');fs.writeFileSync(gradle,s);
