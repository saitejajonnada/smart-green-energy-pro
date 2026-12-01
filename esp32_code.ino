// Smart Green Energy - ESP32 data server
// Arduino IDE: Board = "ESP32 Dev Module". No extra libraries needed.
#include <WiFi.h>
#include <WebServer.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>

const char* WIFI_NAME = "YOUR_WIFI_NAME";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

// Firebase Realtime Database URL (no slash at the end)
const String FIREBASE_URL = "https://your-project-default-rtdb.firebaseio.com";

const int FOOT_PIN = 34;      // footstep generator voltage (use a voltage divider, max 3.3V)
const int SPEED_PIN = 35;     // speed breaker generator voltage (voltage divider, max 3.3V)
const float DIVIDER = 3.0;    // divider ratio (e.g. 20k+10k over 10k = 3.0)
const float LOAD_OHMS = 100;  // load resistor, used to estimate current
const float TRIGGER_V = 1.0;  // voltage above this counts as a step / vehicle

WebServer server(80);
int steps = 0, cars = 0;
float fV = 0, sV = 0, fWh = 0, sWh = 0;
unsigned long lastSend = 0, lastLoop = 0;
bool fHigh = false, sHigh = false;

float readVolts(int pin) {
  return analogRead(pin) / 4095.0 * 3.3 * DIVIDER;
}

void sendData() {
  float fA = fV / LOAD_OHMS * 1000.0;  // mA
  float sA = sV / LOAD_OHMS * 1000.0;  // mA
  String j = "{\"steps\":" + String(steps) + ",\"fV\":" + String(fV, 2) + ",\"fA\":" + String(fA, 1) +
             ",\"cars\":" + String(cars) + ",\"sV\":" + String(sV, 2) + ",\"sA\":" + String(sA, 1) + "}";
  server.sendHeader("Access-Control-Allow-Origin", "*");  // lets the website read this data
  server.send(200, "application/json", j);
}

void sendToCloud() {
  float fA = fV / LOAD_OHMS * 1000.0, sA = sV / LOAD_OHMS * 1000.0;
  String j = "{\"steps\":" + String(steps) + ",\"fV\":" + String(fV, 2) + ",\"fA\":" + String(fA, 1) +
             ",\"fE\":" + String(fWh, 5) + ",\"cars\":" + String(cars) + ",\"sV\":" + String(sV, 2) +
             ",\"sA\":" + String(sA, 1) + ",\"sE\":" + String(sWh, 5) + ",\"ts\":{\".sv\":\"timestamp\"}}";
  WiFiClientSecure client;
  client.setInsecure();  // fine for a demo; skips certificate checking
  HTTPClient http;
  http.begin(client, FIREBASE_URL + "/live.json");
  http.addHeader("Content-Type", "application/json");
  int code = http.PUT(j);
  Serial.println(code == 200 ? "Cloud OK" : "Cloud error " + String(code));
  http.end();
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\nConnected. Put this address in the website:");
  Serial.println("http://" + WiFi.localIP().toString());
  server.on("/data", sendData);
  server.begin();
}

void loop() {
  fV = readVolts(FOOT_PIN);
  sV = readVolts(SPEED_PIN);
  if (fV > TRIGGER_V && !fHigh) { steps++; fHigh = true; }
  if (fV <= TRIGGER_V) fHigh = false;
  if (sV > TRIGGER_V && !sHigh) { cars++; sHigh = true; }
  if (sV <= TRIGGER_V) sHigh = false;
  unsigned long now = millis();
  float dt = (now - lastLoop) / 3600000.0;  // hours
  lastLoop = now;
  fWh += fV * (fV / LOAD_OHMS) * dt;
  sWh += sV * (sV / LOAD_OHMS) * dt;
  if (now - lastSend > 2000 && WiFi.status() == WL_CONNECTED) { lastSend = now; sendToCloud(); }
  server.handleClient();
  delay(10);
}
