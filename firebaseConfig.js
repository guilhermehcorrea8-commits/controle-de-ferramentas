import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDEfU_J7dugXSLrfm0LBkmKGNEW_7DWQ5I",
  authDomain: "controle-ferramentas-7.firebaseapp.com",
  databaseURL: "https://controle-ferramentas-7-default-rtdb.firebaseio.com",
  projectId: "controle-ferramentas-7",
  storageBucket: "controle-ferramentas-7.firebasestorage.app",
  messagingSenderId: "717505556315",
  appId: "1:717505556315:web:d1ddb618677fb526e7f47e",
  measurementId: "G-P7SR366HPF",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);