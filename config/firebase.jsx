import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCVL9qvvUdQXOxyd18EuXeXAIRdyWINHvk",
  authDomain: "mansu-1ec1e.firebaseapp.com",
  projectId: "mansu-1ec1e",
  storageBucket: "mansu-1ec1e.firebasestorage.app",
  messagingSenderId: "664696170023",
  appId: "1:664696170023:web:12d14653d511c442fa5002",
  measurementId: "G-7XEWVK5T8E"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;