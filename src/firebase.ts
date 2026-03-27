import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCGNAwp4ThzYSdprPgAiTSytOWjbNox7Fo",
  authDomain: "time-a82ec.firebaseapp.com",
  projectId: "time-a82ec",
  storageBucket: "time-a82ec.firebasestorage.app",
  messagingSenderId: "126912717898",
  appId: "1:126912717898:web:0ee2daa91d301ca00432b3"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
