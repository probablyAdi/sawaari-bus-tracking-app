import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js';
import { getDatabase, ref, set, onValue } from 'https://www.gstatic.com/firebasejs/10.5.0/firebase-database.js';

const firebaseConfig = {
  apiKey: "AIzaSyC_dvvzIYkp4XwOZhesMoWptf-ObKlxnA8",
  authDomain: "sawaari-tracking.firebaseapp.com",
  databaseURL: "https://sawaari-tracking-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sawaari-tracking",
  storageBucket: "sawaari-tracking.firebasestorage.app",
  messagingSenderId: "269652091047",
  appId: "1:269652091047:web:714b3b4f41d6c5482a7b82"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { database, ref, set, onValue };
