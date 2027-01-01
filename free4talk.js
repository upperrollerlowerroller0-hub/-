window.Free4Talk = function Free4Talk(options = {}) {
  const parentWin = window.parent;
  const isEmbedded = Boolean(parentWin && parentWin !== window);

  if (!isEmbedded && options.requireParent) {
    throw new Error("Not found parent window");
  }

  const isDEV = window.location.href.indexOf("http://localhost:3456/") === 0;
  const PARENT_ORIGIN = isDEV
    ? "http://localhost:6969"
    : "https://www.free4talk.com";

  const COMMAND = {
    ME: "ME",
    PARTICIPANT_LIST: "PARTICIPANT_LIST",
    DISPLAY_MODE: "DISPLAY_MODE",
    READY: "READY",
    MESSAGE: "MESSAGE"
  };

  const PROTOCOL = {
    TCP: "TCP",
    UDP: "UDP"
  };

  let readySent = false;
  let destroyed = false;

  const postMessage = (data = {}) => {
    if (destroyed || !isEmbedded) return false;
    parentWin.postMessage(data, PARENT_ORIGIN);
    return true;
  };

  const sendReady = (force = false) => {
    if (readySent && !force) return false;
    const ok = postMessage({ cmd: COMMAND.READY });
    if (ok) readySent = true;
    return ok;
  };

  const sendMessage = (to, data, { protocol = PROTOCOL.TCP } = {}) => {
    const safeProtocol = protocol === PROTOCOL.UDP ? PROTOCOL.UDP : PROTOCOL.TCP;
    return postMessage({
      cmd: COMMAND.MESSAGE,
      protocol: safeProtocol,
      to: Array.isArray(to) ? to.join("|") : to,
      data
    });
  };

  const sendTcpMessage = (to, data) =>
    sendMessage(to, data, { protocol: PROTOCOL.TCP });

  const sendUdpMessage = (to, data) =>
    sendMessage(to, data, { protocol: PROTOCOL.UDP });

  const EVENTS = {
    ME: "free4talk:me",
    PARTICIPANT_LIST: "free4talk:participant-list",
    DISPLAY_MODE: "free4talk:display-mode",
    READY: "free4talk:ready",
    MESSAGE: "free4talk:message"
  };

  const handleMessage = event => {
    if (destroyed || !isEmbedded) return;
    if (event.source !== parentWin) return;
    if (event.origin !== PARENT_ORIGIN) return;

    const message = event.data;
    if (!message || typeof message !== "object") return;

    const eventName = EVENTS[message.cmd];
    if (!eventName) return;

    window.dispatchEvent(
      new CustomEvent(eventName, {
        detail: { from: message.from, data: message.data }
      })
    );
  };

  const createClientIframe = (type, id, iframeOptions = {}) => {
    const fields = [
      "fontFamily", "fontSize", "fontWeight", "fontStyle",
      "lineHeight", "letterSpacing", "color", "textAlign",
      "textDecoration", "textDecorationColor", "textDecorationStyle",
      "textDecorationThickness", "textUnderlineOffset", "textTransform",
      "textShadow", "whiteSpace", "wordBreak", "overflowWrap",
      "textOverflow", "width", "height", "minWidth", "minHeight",
      "maxWidth", "maxHeight", "overflow"
    ];

    const values = { type, id };
    fields.forEach(key => {
      values[key] = iframeOptions[key] || "";
    });

    const params = new URLSearchParams(values);
    const iframe = document.createElement("iframe");
    iframe.src = `${PARENT_ORIGIN}/external-app-client.html?${params.toString()}`;
    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin");
    return iframe;
  };

  window.addEventListener("message", handleMessage);

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    window.removeEventListener("message", handleMessage);
  };

  return {
    isEmbedded,
    sendReady,
    sendMessage,
    sendTcpMessage,
    sendUdpMessage,
    createClientIframe,
    destroy
  };
};





const ALLOWED_ORIGINS = new Set(["https://free4talk.com", "https://www.free4talk.com"]);
window.addEventListener("message", (event) => {
  if (!ALLOWED_ORIGINS.has(event.origin)) return;
  const msg = event.data;
  if (!msg || typeof msg !== "object") return;
  if (msg.cmd === "READY" || msg.type === "READY") {
    window.dispatchEvent(new CustomEvent("free4talk:ready", { detail: msg }));
  }
  if (msg.cmd === "DISPLAY_MODE" || msg.type === "DISPLAY_MODE") {
    window.dispatchEvent(new CustomEvent("free4talk:display-mode", { detail: msg.data || msg.mode }));
  }
});
