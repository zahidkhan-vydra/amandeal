import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

const PIN_SESSION_KEY = "amandeal_pin_unlocked";

export async function adminLogin(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function adminLogout() {
  sessionStorage.removeItem(PIN_SESSION_KEY);
  await signOut(auth);
}

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function makeSalt() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hasPin(user) {
  const snap = await getDoc(doc(db, "adminPrivate", user.uid));
  return snap.exists() && typeof snap.data().pinHash === "string";
}

export async function setPin(user, pin) {
  if (!/^\d{4,6}$/.test(pin)) throw new Error("PIN must be 4 to 6 digits");
  const salt = makeSalt();
  const pinHash = await sha256(salt + ":" + pin);
  await setDoc(doc(db, "adminPrivate", user.uid), { pinHash, salt, updatedAt: Date.now() }, { merge: true });
  sessionStorage.setItem(PIN_SESSION_KEY, "yes");
}

export async function checkPin(user, pin) {
  const snap = await getDoc(doc(db, "adminPrivate", user.uid));
  if (!snap.exists()) return false;
  const data = snap.data();
  const enteredHash = await sha256(data.salt + ":" + pin);
  const ok = enteredHash === data.pinHash;
  if (ok) sessionStorage.setItem(PIN_SESSION_KEY, "yes");
  return ok;
}

export function isPinUnlocked() {
  return sessionStorage.getItem(PIN_SESSION_KEY) === "yes";
}

export function lockPin() {
  sessionStorage.removeItem(PIN_SESSION_KEY);
}

export async function changePin(user, currentPassword, newPin) {
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await setPin(user, newPin);
}

export async function changeAdminPassword(user, currentPassword, newPassword) {
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}
