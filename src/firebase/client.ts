// firebase/client.ts
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";

// 🔥 Replace with your Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyBt8BSMCvX0BSlLafWpZggyzMEWYpONQ0k",
  authDomain: "restaurant-menu-af64e.firebaseapp.com",
  projectId: "restaurant-menu-af64e",
  storageBucket: "restaurant-menu-af64e.firebasestorage.app",
  messagingSenderId: "674235220835",
  appId: "1:674235220835:web:c216d17456745845cc4956",
  measurementId: "G-SX68K3GJV2",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// --- Firestore helpers ---

// Listen to all orders in real-time
export const listenOrders = (callback: (orders: any[]) => void) => {
  const ordersRef = collection(db, "orders");
  const q = query(ordersRef, orderBy("createdAt", "desc"));
  const unsub = onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(orders);
  });
  return unsub;
};

// Update an order by id
export const updateOrder = async (id: string, data: Partial<any>) => {
  const orderRef = doc(db, "orders", id);
  await updateDoc(orderRef, data);
};