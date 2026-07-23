import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDocFromServer, collection, getDocs, setDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import * as fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));

const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function test() {
  try {
    console.log("Testing connection doc...");
    await getDocFromServer(doc(db, 'connection', 'test'));
    console.log("Connection test successful");

    // test inventory reading without auth
    console.log("Testing inventory reading without auth...");
    try {
        await getDocs(collection(db, 'inventory'));
        console.log("Unexpected: managed to read inventory without auth");
    } catch (e: any) {
        console.log("Expected error for inventory: ", e.message);
    }

  } catch (e: any) {
    console.error("Test failed: ", e.message);
  }
}

test();
