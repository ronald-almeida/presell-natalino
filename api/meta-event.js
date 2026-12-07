const ALLOWED_EVENTS = new Set(["Purchase"]);

function getForwardedIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  return typeof forwarded === "string" ? forwarded.split(",")[0].trim() : undefined;
}

function parseBody(request) {
  if (request.body && typeof request.body === "object") return request.body;
  if (typeof request.body === "string") {
    try {
      return JSON.parse(request.body);
    } catch {
      return {};
    }
  }
  return {};
}

module.exports = async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const pixelId = process.env.META_PIXEL_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!pixelId || !accessToken) {
    return response.status(503).json({ error: "Meta tracking is not configured" });
  }

  const body = parseBody(request);
  const eventName = ALLOWED_EVENTS.has(body.eventName) ? body.eventName : "Purchase";
  const eventId = typeof body.eventId === "string" ? body.eventId.slice(0, 100) : "";
  if (!eventId) return response.status(400).json({ error: "Missing event id" });

  const eventSourceUrl = typeof body.eventSourceUrl === "string"
    ? body.eventSourceUrl.slice(0, 2048)
    : "https://presell-natalino.vercel.app/";

  const configuredValue = Number(process.env.META_PURCHASE_VALUE || "1");
  const purchaseValue = Number.isFinite(configuredValue) && configuredValue > 0 ? configuredValue : 1;
  const customData = {
    content_name: "Bubble Natalina",
    value: purchaseValue,
    currency: process.env.META_PURCHASE_CURRENCY || "BRL",
  };

  const graphVersion = process.env.META_GRAPH_API_VERSION || "v27.0";
  const graphUrl = `https://graph.facebook.com/${graphVersion}/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`;
  const event = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: "website",
    event_source_url: eventSourceUrl,
    user_data: {
      client_user_agent: request.headers["user-agent"] || "",
    },
    custom_data: customData,
  };

  const clientIp = getForwardedIp(request);
  if (clientIp) event.user_data.client_ip_address = clientIp;

  try {
    const metaResponse = await fetch(graphUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [event] }),
    });
    const result = await metaResponse.json();
    if (!metaResponse.ok) {
      return response.status(502).json({ error: "Meta rejected the event", details: result });
    }
    return response.status(200).json({ ok: true, events_received: result.events_received ?? 1 });
  } catch {
    return response.status(502).json({ error: "Could not reach Meta" });
  }
}
