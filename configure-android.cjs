const fs=require('fs');
const file='android/app/src/main/AndroidManifest.xml';let s=fs.readFileSync(file,'utf8');s=s.replace('<application','<application android:appCategory="game"').replace('<activity','<activity android:screenOrientation="portrait"');fs.writeFileSync(file,s);
const gradle='android/app/build.gradle';s=fs.readFileSync(gradle,'utf8').replace(/versionCode \d+/,'versionCode 201').replace(/versionName "[^"]+"/,'versionName "2.0.1"');fs.writeFileSync(gradle,s);

const icon='<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#14281F" android:pathData="M0,0h108v108h-108z"/><path android:fillColor="#D9B673" android:pathData="M20,32h12v10h10v-18h10v10h8v-10h10v18h10v-10h10v53h-70z"/><path android:fillColor="#14281F" android:pathData="M46,85v-26q8,-10 16,0v26zM29,52h6v10h-6zM76,52h6v10h-6z"/></vector>';
fs.writeFileSync('android/app/src/main/res/drawable/hexempire_icon.xml',icon);
fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/@mipmap\/ic_launcher_round/g,'@drawable/hexempire_icon').replace(/@mipmap\/ic_launcher/g,'@drawable/hexempire_icon'));
