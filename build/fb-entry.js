export {initializeApp} from 'firebase/app';
export {initializeFirestore,getFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,onSnapshot,query,orderBy,limit,setDoc,deleteDoc,getDoc,waitForPendingWrites,terminate,clearIndexedDbPersistence} from 'firebase/firestore';
export {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from 'firebase/auth';
