/**
 * مِشكاة | Mishkah — Teacher PIN check (server-side only)
 * File: lib/teacher-pin.js
 * Description: The PIN lives only in the hosting environment (TEACHER_PIN).
 * There is no default: if it is unset, live AI generation stays locked.
 */

const crypto = require('crypto');

function normalizePin(value) {
  return (value == null ? '' : String(value)).trim().toUpperCase();
}

function getConfiguredPin() {
  // Only TEACHER_PIN. The legacy MISHKAH_TEACHER_PIN is deliberately ignored:
  // wherever it is still set, it may hold the old PIN that was published in git.
  return normalizePin(process.env.TEACHER_PIN);
}

function isTeacherPinConfigured() {
  return getConfiguredPin().length > 0;
}

// Constant-time comparison: hash both sides to equal-length digests first,
// so neither the content nor the length of the PIN leaks through timing.
function verifyTeacherPin(candidate) {
  const configured = getConfiguredPin();
  const incoming = normalizePin(candidate);
  if (!configured || !incoming) return false;
  const a = crypto.createHash('sha256').update(configured).digest();
  const b = crypto.createHash('sha256').update(incoming).digest();
  return crypto.timingSafeEqual(a, b);
}

module.exports = { verifyTeacherPin, isTeacherPinConfigured };
