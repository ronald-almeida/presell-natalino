// Centralize the destination here so the ad link can be changed in one place.
const DESTINATION_URL = "https://seu-destino-aqui.com.br";
const META_CONFIG_ENDPOINT = "/api/meta-config";
const META_EVENT_ENDPOINT = "/api/meta-event";
const META_EVENT_NAME = "Purchase";
const META_PURCHASE_VALUE = 1;
const META_PURCHASE_CURRENCY = "BRL";

const createEventId = () => {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `purchase-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const initializeMetaPixel = async () => {
  try {
    const response = await fetch(META_CONFIG_ENDPOINT, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return false;

    const { pixelId } = await response.json();
    if (!/^\\d+$/.test(String(pixelId || ""))) return false;

    // Meta Pixel's browser queue lets events be sent as soon as the library loads.
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", String(pixelId));
    window.fbq("track", "PageView");
    return true;
  } catch {
    return false;
  }
};

const metaPixelReady = initializeMetaPixel();

const sendConversionsApiEvent = (eventId) => {
  const payload = JSON.stringify({
    eventName: META_EVENT_NAME,
    eventId,
    eventSourceUrl: window.location.href,
  });

  if (navigator.sendBeacon) {
    const accepted = navigator.sendBeacon(
      META_EVENT_ENDPOINT,
      new Blob([payload], { type: "application/json" }),
    );
    if (accepted) return;
  }

  fetch(META_EVENT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => undefined);
};

const trackPurchase = (eventId) => {
  metaPixelReady.then(() => {
    if (typeof window.fbq === "function") {
      window.fbq(
        "track",
        META_EVENT_NAME,
        {
          content_name: "Bubble Natalina",
          value: META_PURCHASE_VALUE,
          currency: META_PURCHASE_CURRENCY,
        },
        { eventID: eventId },
      );
    }
  });
};

document.querySelectorAll("[data-destination-link]").forEach((link) => {
  link.href = DESTINATION_URL;

  link.addEventListener("click", (event) => {
    if (DESTINATION_URL.includes("seu-destino-aqui")) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    const eventId = createEventId();
    trackPurchase(eventId);
    sendConversionsApiEvent(eventId);

    // Give the browser and sendBeacon a short window before redirecting.
    window.setTimeout(() => window.location.assign(link.href), 180);
  });
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();
