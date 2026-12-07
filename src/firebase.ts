// import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
// // TODO: Add SDKs for Firebase products that you want to use
// // https://firebase.google.com/docs/web/setup#available-libraries

// // Your web app's Firebase configuration
// // For Firebase JS SDK v7.20.0 and later, measurementId is optional
// const firebaseConfig = {
//   apiKey: "AIzaSyAZNJoyzaVgWgjb0jJdUL0SldReOjJVUIY",
//   authDomain: "travelmate-44f3f.firebaseapp.com",
//   projectId: "travelmate-44f3f",
//   storageBucket: "travelmate-44f3f.firebasestorage.app",
//   messagingSenderId: "744945176629",
//   appId: "1:744945176629:web:d0c6efe38e292dcc35617c",
//   measurementId: "G-EE079CFB3W"
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);


import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAZNJoyzaVgWgjb0jJdUL0SldReOjJVUIY",
  authDomain: "travelmate-44f3f.firebaseapp.com",
  projectId: "travelmate-44f3f",
  storageBucket: "travelmate-44f3f.firebasestorage.app",
  messagingSenderId: "744945176629",
  appId: "1:744945176629:web:d0c6efe38e292dcc35617c",
  measurementId: "G-EE079CFB3W"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
