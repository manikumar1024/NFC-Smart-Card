# ESP32 Firmware & Hardware Setup Guide

This directory contains the C++ Arduino firmware for the **ESP32 + RC522 + SSD1306 OLED** student attendance reader node.

---

## 1. Hardware Pinout & Wiring

### RC522 RFID Reader Pin Mapping (SPI Interface)

| RC522 Pin | ESP32 GPIO Pin | Notes |
|-----------|----------------|-------|
| **SDA / SS** | **GPIO 5** | Chip Select |
| **SCK** | **GPIO 18** | SPI Clock |
| **MOSI** | **GPIO 23** | SPI Master Out Slave In |
| **MISO** | **GPIO 19** | SPI Master In Slave Out |
| **RST** | **GPIO 22** | Reset Pin |
| **3.3V** | **3V3** | **DO NOT connect to 5V!** |
| **GND** | **GND** | Ground |
| **IRQ** | Not Connected | N/C |

### SSD1306 0.96" OLED Display (I2C Interface)

| OLED Pin | ESP32 GPIO Pin | Notes |
|----------|----------------|-------|
| **GND** | **GND** | Ground |
| **VCC** | **3V3** | Power (3.3V) |
| **SCL / SCK** | **GPIO 25** | I2C Clock |
| **SDA** | **GPIO 21** | I2C Data |

---

## 2. Required Arduino IDE Libraries

Install the following libraries via **Arduino IDE → Tools → Manage Libraries...** (or `Ctrl+Shift+I`):

1. **`MFRC522`** by *github.com/miguelbalboa/rfid* (v1.4.10+)
2. **`Adafruit SSD1306`** by *Adafruit* (v2.5.9+)
3. **`Adafruit GFX Library`** by *Adafruit* (v1.11.9+)
4. **`ArduinoJson`** by *Benoit Blanchon* (v6.x or v7.x)

---

## 3. Firmware Configuration

Open `esp32/smart_student_card/smart_student_card.ino` in Arduino IDE and configure the settings at the top of the file:

```cpp
// 1. Enter your local Wi-Fi SSID and Password
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// 2. Set backend URL to your computer's local IP address (find using ipconfig / ifconfig)
const char* BACKEND_URL   = "http://192.168.1.100:8000/api/v1/attendance/scan";

// 3. Set Reader Credentials
const char* READER_ID     = "CLASSROOM_01";
const char* READER_API_KEY = "classroom01-secret-key-12345";
```

> [!IMPORTANT]
> **Do NOT use `http://localhost:8000`!**
> `localhost` on the ESP32 refers to the ESP32 microcontroller itself. You MUST use your host machine's Wi-Fi / Local Network IP address (e.g. `http://192.168.1.100:8000`).

---

## 4. Flashing to ESP32

1. Connect your ESP32 board to your computer via USB cable.
2. In Arduino IDE, select:
   - **Board**: `ESP32 Dev Module` (or `DOIT ESP32 DEVKIT V1`)
   - **Port**: Select your CP2102 COM Port (e.g., `COM3`, `COM4`)
3. Click **Upload** (`Ctrl+U`).
4. Open **Serial Monitor** (`Ctrl+Shift+M`) set to **115200 baud**.
5. Once uploaded, the OLED will display `CONNECTING...` followed by `SMART STUDENT / TAP CARD`.

---

## 5. OLED Display Messages

- **Idle**:
  ```
  SMART STUDENT
  TAP CARD
  ```
- **Success**:
  ```
  ✓ PRESENT
  Rahul Kumar
  STU001
  ```
- **Duplicate Tap**:
  ```
  ALREADY MARKED
  Rahul Kumar
  STU001
  ```
- **Unknown Card**:
  ```
  UNKNOWN CARD
  Please register
  A3 7F 21 9C
  ```
- **Server Error / Network Issue**:
  ```
  SERVER ERROR
  Try again
  ```
