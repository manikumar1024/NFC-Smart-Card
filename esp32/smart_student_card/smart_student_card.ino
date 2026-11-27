/*
 * Smart Student NFC Card Attendance System — ESP32 Firmware
 * 
 * Hardware:
 * - ESP32 DevKit V1 / ESP32-WROOM-32
 * - MFRC522 RFID/NFC Reader
 * - SSD1306 0.96" OLED Display (I2C)
 * 
 * Pin Configuration:
 * RC522 SPI:
 *   SDA / SS   : GPIO 5
 *   SCK        : GPIO 18
 *   MOSI       : GPIO 23
 *   MISO       : GPIO 19
 *   RST        : GPIO 22
 *   3.3V       : 3V3
 *   GND        : GND
 * 
 * SSD1306 OLED I2C:
 *   SDA        : GPIO 21
 *   SCL / SCK  : GPIO 25
 *   VCC        : 3V3
 *   GND        : GND
 * 
 * Libraries Required (install via Arduino Library Manager):
 * 1. MFRC522 by github.com/miguelbalboa/rfid
 * 2. Adafruit SSD1306 by Adafruit
 * 3. Adafruit GFX Library by Adafruit
 * 4. ArduinoJson by Benoit Blanchon (v6 or v7)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <ArduinoJson.h>

// ============================================================
// CONFIGURATION (Update with your network & backend settings)
// ============================================================

// Wi-Fi Credentials
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// Backend API URL
// IMPORTANT: Do NOT use http://localhost:8000 on ESP32!
// Use your laptop/server's local IP address (e.g. http://192.168.1.100:8000)
const char* BACKEND_URL   = "http://192.168.1.100:8000/api/v1/attendance/scan";

// Reader Identifier & API Key
const char* READER_ID     = "CLASSROOM_01";
const char* READER_API_KEY = "classroom01-secret-key-12345";

// Hardware Pin Definitions
#define SS_PIN    5
#define RST_PIN   22
#define OLED_SDA  21
#define OLED_SCL  25

#define SCREEN_WIDTH  128
#define SCREEN_HEIGHT 64
#define OLED_RESET    -1
#define OLED_ADDRESS  0x3C

// Global Instances
MFRC522 mfrc522(SS_PIN, RST_PIN);
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// Forward declarations for display helpers
void showIdleScreen();
void showMessageScreen(const char* title, const char* line1, const char* line2 = "");
void connectWiFi();
String readCardUID();
void waitForCardRemoval();

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n=== Smart Student Card System Starting ===");

  // Initialize I2C for OLED with custom pins (SDA=21, SCL=25)
  Wire.begin(OLED_SDA, OLED_SCL);

  // Initialize OLED Display
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDRESS)) {
    Serial.println(F("SSD1306 allocation failed!"));
    for (;;); // Don't proceed, loop forever
  }

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  showMessageScreen("SMART STUDENT", "INITIALIZING...", "Connecting WiFi");

  // Connect to Wi-Fi
  connectWiFi();

  // Initialize SPI & RC522 RFID Reader
  SPI.begin();
  mfrc522.PCD_Init();
  delay(100);
  mfrc522.PCD_DumpVersionToSerial();

  Serial.println("System Ready. Waiting for RFID cards...");
  showIdleScreen();
}

void loop() {
  // 1. Maintain Wi-Fi Connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Wi-Fi disconnected! Reconnecting...");
    showMessageScreen("WIFI DISCONNECTED", "RECONNECTING...");
    connectWiFi();
    showIdleScreen();
  }

  // 2. Look for new RFID/NFC cards
  if (!mfrc522.PICC_IsNewCardPresent()) {
    delay(50);
    return;
  }

  // 3. Read Card Serial / UID
  if (!mfrc522.PICC_ReadCardSerial()) {
    delay(50);
    return;
  }

  // 4. Extract and normalize UID string
  String cardUID = readCardUID();
  Serial.print("Card Scanned! UID: ");
  Serial.println(cardUID);

  // Show "SCANNING..." state on OLED
  showMessageScreen("CARD SCANNED", "UID:", cardUID.c_str());

  // 5. Send HTTP POST request to backend
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(BACKEND_URL);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("X-API-Key", READER_API_KEY);
    http.addHeader("X-Reader-ID", READER_ID);
    http.setTimeout(5000); // 5-second timeout

    // Create JSON Payload
    StaticJsonDocument<256> doc;
    doc["card_uid"] = cardUID;
    doc["reader_id"] = READER_ID;

    String jsonPayload;
    serializeJson(doc, jsonPayload);

    Serial.print("Sending POST request: ");
    Serial.println(jsonPayload);

    int httpResponseCode = http.POST(jsonPayload);

    if (httpResponseCode > 0) {
      String responseBody = http.getString();
      Serial.print("HTTP Response code: ");
      Serial.println(httpResponseCode);
      Serial.println("Response: " + responseBody);

      // Parse JSON Response
      StaticJsonDocument<512> resDoc;
      DeserializationError error = deserializeJson(resDoc, responseBody);

      if (!error) {
        bool success = resDoc["success"] | false;
        const char* statusStr = resDoc["status"] | "";
        const char* errorCode = resDoc["error_code"] | "";

        if (success) {
          const char* studentName = resDoc["student"]["name"] | "Student";
          const char* studentID = resDoc["student"]["student_id"] | "";

          if (String(statusStr) == "ALREADY_MARKED") {
            showMessageScreen("ALREADY MARKED", studentName, studentID);
          } else {
            showMessageScreen("✓ PRESENT", studentName, studentID);
          }
        } else {
          if (String(errorCode) == "CARD_NOT_REGISTERED") {
            showMessageScreen("UNKNOWN CARD", "Please register", cardUID.c_str());
          } else if (String(errorCode) == "CARD_INACTIVE") {
            showMessageScreen("CARD INACTIVE", "Contact Admin");
          } else if (String(errorCode) == "STUDENT_INACTIVE") {
            showMessageScreen("STUDENT INACTIVE", "Contact Admin");
          } else {
            showMessageScreen("SCAN ERROR", errorCode);
          }
        }
      } else {
        Serial.println("JSON Parsing Failed!");
        showMessageScreen("SERVER ERROR", "Bad Response");
      }
    } else {
      Serial.print("HTTP POST Failed. Error: ");
      Serial.println(http.errorToString(httpResponseCode).c_str());
      showMessageScreen("SERVER ERROR", "Try again");
    }

    http.end();
  } else {
    showMessageScreen("NO INTERNET", "Check WiFi");
  }

  // 6. Halt PICC & Stop Encryption
  mfrc522.PICC_HaltA();
  mfrc522.PCD_StopCrypto1();

  // 7. Wait until card is physically removed from reader before accepting next scan
  waitForCardRemoval();

  // 8. Return to Idle Display
  delay(1000);
  showIdleScreen();
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi: ");
  Serial.println(WIFI_SSID);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWi-Fi Connected!");
    Serial.print("ESP32 IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWi-Fi Connection Failed!");
  }
}

String readCardUID() {
  String uidStr = "";
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    if (mfrc522.uid.uidByte[i] < 0x10) {
      uidStr += "0";
    }
    uidStr += String(mfrc522.uid.uidByte[i], HEX);
    if (i < mfrc522.uid.size - 1) {
      uidStr += " ";
    }
  }
  uidStr.toUpperCase();
  return uidStr;
}

void waitForCardRemoval() {
  // Poll until no card is present
  int timeout = 0;
  while (timeout < 50) {
    if (!mfrc522.PICC_IsNewCardPresent()) {
      break;
    }
    delay(100);
    timeout++;
  }
}

void showIdleScreen() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(16, 10);
  display.println(F("SMART STUDENT"));
  display.drawLine(0, 24, 128, 24, SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(18, 36);
  display.println(F("TAP CARD"));
  display.display();
}

void showMessageScreen(const char* title, const char* line1, const char* line2) {
  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 4);
  display.println(title);
  display.drawLine(0, 16, 128, 16, SSD1306_WHITE);

  display.setTextSize(1);
  display.setCursor(0, 26);
  display.println(line1);

  if (strlen(line2) > 0) {
    display.setCursor(0, 44);
    display.println(line2);
  }

  display.display();
}
