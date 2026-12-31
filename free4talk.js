window.Free4Talk = function Free4Talk() {
  if (!window.parent) {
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

  const postMessage = (data = {}) => {
    window.parent.postMessage(data, PARENT_ORIGIN);
  };

  const sendReady = () => {
    postMessage({
      cmd: COMMAND.READY
    });
  };

  const sendMessage = (to, data, { protocol = PROTOCOL.TCP } = {}) => {
    postMessage({
      cmd: COMMAND.MESSAGE,
      protocol,
      to: Array.isArray(to) ? to.join("|") : to,
      data
    });
  };

  const sendTcpMessage = (to, data) =>
    sendMessage(to, data, { protocol: PROTOCOL.TCP });

  const sendUdpMessage = (to, data) =>
    sendMessage(to, data, { protocol: PROTOCOL.UDP });

  const handleMessage = event => {
    if (event.source !== window.parent) return;
    if (event.origin !== PARENT_ORIGIN) return;

    const message = event.data;
    if (!message || typeof message !== "object") return;

    const { from, data } = message;

    const events = {
      ME: "free4talk:me",
      PARTICIPANT_LIST: "free4talk:participant-list",
      DISPLAY_MODE: "free4talk:display-mode",
      READY: "free4talk:ready",
      MESSAGE: "free4talk:message"
    };

    const eventName = events[message.cmd];

    if (eventName) {
      window.dispatchEvent(
        new CustomEvent(eventName, {
          detail: { from, data }
        })
      );
    }
  };

  const createClientIframe = (type, id, options = {}) => {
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
      values[key] = options[key] || "";
    });

    const params = new URLSearchParams(values);
    const iframe = document.createElement("iframe");

    iframe.src =
      `${PARENT_ORIGIN}/external-app-client.html?${params.toString()}`;

    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin");

    return iframe;
  };

  window.addEventListener("message", handleMessage);

  return {
    sendReady,
    sendMessage,
    sendTcpMessage,
    sendUdpMessage,
    createClientIframe
  };
};
