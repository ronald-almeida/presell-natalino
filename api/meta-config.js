module.exports = function handler(_request, response) {
  response.setHeader("Cache-Control", "public, max-age=60, s-maxage=60");
  response.status(200).json({
    // Pixel IDs are public configuration; the Access Token is never returned here.
    pixelId: process.env.META_PIXEL_ID || "",
  });
}
