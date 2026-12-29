// Copies the on-device hand finder (Apache-2.0) next to the site so clients' photos never leave their phone.
import {cpSync,mkdirSync,readdirSync} from 'node:fs'
const from='node_modules/@mediapipe/hands/',to='public/hands/'
mkdirSync(to,{recursive:true})
for(const f of readdirSync(from))if(/^(hands\.(js|binarypb)|hand_landmark_lite\.tflite|hands_solution_.*)$/.test(f))cpSync(from+f,to+f)
