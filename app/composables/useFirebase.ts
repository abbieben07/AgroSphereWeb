import { initializeApp } from 'firebase/app'
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyDMmOs9dtCjFmd8nsrrgACMLgwmWXBu3Qw",
    authDomain: "project-70784048-6260-4b75-b73.firebaseapp.com",
    projectId: "project-70784048-6260-4b75-b73",
    storageBucket: "project-70784048-6260-4b75-b73.firebasestorage.app",
    messagingSenderId: "845036064438",
    appId: "1:845036064438:web:c2781b0eb2e5de76a6a017",
    measurementId: "G-6VVBG2SNVQ"
};

const app = initializeApp(firebaseConfig)
const analytics = getAnalytics(app);


export default app
