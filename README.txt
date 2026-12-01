SMART GREEN ENERGY - HOW TO RUN

WEBSITE (no installation needed)
1. Keep index.html, style.css and script.js in the same folder.
2. Double-click index.html. It opens in your browser and starts in demo mode.

OPTIONAL: run as a local server (so phones on your Wi-Fi can open it)
1. Open a terminal in this folder.
2. Run:  python -m http.server 8000
3. Open http://localhost:8000  (or http://YOUR_PC_IP:8000 from a phone)

CONNECT THE ESP32 (real hardware data)
1. Open esp32_code.ino in Arduino IDE.
2. Enter your Wi-Fi name and password, then upload to the ESP32.
3. Open Serial Monitor (115200). It prints the ESP32 address, e.g. http://192.168.1.50
4. Open the website > About page > enter that address > Connect.
   Or set DEFAULT_ESP32_URL at the top of script.js.
5. The PC/phone and the ESP32 must be on the same Wi-Fi.
   Use the website from file:// or http://, not from an https:// page.

Wiring: footstep generator -> voltage divider -> GPIO34
        speed breaker generator -> voltage divider -> GPIO35
        (never connect more than 3.3V directly to an ESP32 pin)

CLOUD SETUP (live data from anywhere, works with your custom domain)
1. Go to console.firebase.google.com > Add project (free).
2. Build > Realtime Database > Create database > Start in test mode.
3. Copy the database URL (https://xxxx-default-rtdb.firebaseio.com).
4. Paste it in two places: FIREBASE_URL in script.js and in esp32_code.ino.
5. Upload the ESP32 code. Serial Monitor should print "Cloud OK" every 2 seconds.
6. Open the website. The Dashboard shows "Live from device (cloud)".
   If the device stops for 15 seconds it shows "Device offline" with the last totals.
7. Optional security: Realtime Database > Rules, paste:
   {"rules":{"live":{".read":true,".write":true},".read":false,".write":false}}

PUT ONLINE WITH YOUR DOMAIN
1. Go to netlify.com > drag this whole folder onto the deploy page.
2. Domain management > Add custom domain > follow the DNS steps at your registrar.
