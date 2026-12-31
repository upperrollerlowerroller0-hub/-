FIN SAMURAI — FREE4TALK REAL-TIME 1v1 PvP

This build adds a two-player PvP mode while retaining the original single-player/boss code and assets.

MATCH FLOW
- The Free4Talk OWNER is the authoritative match host. A GUEST joins that session.
- Both players must open the External App; PARTICIPANT_LIST only includes app participants who sent READY.
- The match pairs the OWNER with one GUEST. Additional app participants are spectators and cannot send match actions to the pair.
- If either participant leaves during a live match, the remaining player receives a disconnect win. Free4Talk does not automatically transfer OWNER status, so this build uses a safe disconnect result instead of pretending to migrate authority.

CONTROLS
A/D move · SPACE double jump · SHIFT dash · J combo · K power strike · Q energy burst · F fullscreen.

NETWORKING
- Free4Talk's documented window.postMessage MESSAGE protocol is used through free4talk.js.
- UDP sends frequent position updates. TCP carries match start, attack requests, health/result state and rematch requests.
- The host validates sender identity using MESSAGE.from, current match ID, attack type, range, facing, vertical separation and cooldown. Guests never submit damage or health values as authoritative data.
- Health is host-authoritative and clamped to 0–100.

IMPORTANT TESTING NOTE
Run the deployed HTTPS app from the same Free4Talk room in two different participant accounts. Both users must open the app. Verify movement, attacks, hit range, damage, knockout, rematch and disconnect handling in the actual Free4Talk iframe. Static syntax and archive checks cannot verify live Free4Talk transport or browser timing.
