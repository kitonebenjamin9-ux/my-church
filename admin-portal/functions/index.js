const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
initializeApp();
const db = getFirestore();
const SENDGRID_API_KEY = defineSecret('SENDGRID_API_KEY');
const FROM_EMAIL = 'SET_VERIFIED_SENDER_EMAIL';

async function assertPastorOrAdmin(uid) {
  const snap = await db.doc(`users/${uid}`).get();
  const role = String(snap.data()?.role || '').toLowerCase();
  if (!['pastor', 'admin', 'superadmin'].includes(role)) throw new HttpsError('permission-denied', 'Pastor or administrator access required.');
  return role;
}

exports.replyToVisitor = onCall({ secrets: [SENDGRID_API_KEY], cors: true }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  const role = await assertPastorOrAdmin(request.auth.uid);
  const { messageId, replyText } = request.data || {};
  if (typeof messageId !== 'string' || typeof replyText !== 'string' || !replyText.trim() || replyText.length > 5000)
    throw new HttpsError('invalid-argument', 'A message ID and reply text are required.');
  const ref = db.doc(`visitorMessages/${messageId}`);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Visitor message not found.');
  const message = snap.data();
  const replyRef = ref.collection('replies').doc();
  await replyRef.set({ text: replyText.trim(), pastorUid: request.auth.uid, pastorRole: role, createdAt: FieldValue.serverTimestamp(), deliveryStatus: message.email ? 'pending' : 'no-email' });
  await ref.set({ status: 'replied', updatedAt: FieldValue.serverTimestamp(), lastReplyId: replyRef.id }, { merge: true });
  await db.collection('activityLogs').add({ action: 'visitor-message-replied', messageId, actorUid: request.auth.uid, actorRole: role, createdAt: FieldValue.serverTimestamp() });
  if (!message.email) return { saved: true, deliveryStatus: 'no-email', replyId: replyRef.id };
  try {
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST', headers: { Authorization: `Bearer ${SENDGRID_API_KEY.value()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ personalizations: [{ to: [{ email: message.email }] }], from: { email: FROM_EMAIL, name: 'Healing Tabernacle Ministries' }, subject: 'A response from Healing Tabernacle Ministries', content: [{ type: 'text/plain', value: replyText.trim() }] })
    });
    if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
    await replyRef.update({ deliveryStatus: 'sent', sentAt: FieldValue.serverTimestamp() });
    return { saved: true, deliveryStatus: 'sent', replyId: replyRef.id };
  } catch (error) {
    await replyRef.update({ deliveryStatus: 'failed', deliveryError: String(error.message).slice(0, 300) });
    return { saved: true, deliveryStatus: 'failed', replyId: replyRef.id };
  }
});

exports.setMessageHandled = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  const role = await assertPastorOrAdmin(request.auth.uid);
  const { messageId, handled } = request.data || {};
  if (typeof messageId !== 'string' || typeof handled !== 'boolean') throw new HttpsError('invalid-argument', 'Message ID and handled status are required.');
  const ref = db.doc(`visitorMessages/${messageId}`);
  if (!(await ref.get()).exists) throw new HttpsError('not-found', 'Visitor message not found.');
  await ref.set({ status: handled ? 'handled' : 'reopened', handledBy: handled ? request.auth.uid : null, handledAt: handled ? FieldValue.serverTimestamp() : null, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  await db.collection('activityLogs').add({ action: handled ? 'visitor-message-handled' : 'visitor-message-reopened', messageId, actorUid: request.auth.uid, actorRole: role, createdAt: FieldValue.serverTimestamp() });
  return { success: true };
});
