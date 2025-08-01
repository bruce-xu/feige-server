const { userMap } = require('./global');

function handleSignaling(service, payload, ws) {
  const types = [
    "offer",
    "answer",
    "ice-candidate",
    "call-request",
    "call-accepted",
    "call-rejected",
    "call-ended",
  ];
  if (!types.includes(payload.type)) return false;
  const toUser = payload.toUserId;
  if (!toUser || !userMap.has(toUser)) return true;
  const user = userMap.get(toUser);
  user && user.ws && user.ws.send(
    JSON.stringify({
      service,
      payload,
    })
  );
  return true;
}
module.exports = { handleSignaling };
