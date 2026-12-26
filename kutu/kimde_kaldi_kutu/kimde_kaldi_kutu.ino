// Kimde Kaldı, kart okuyuculu kutu
// Öğrenci kartını okutur. Parça onda yoksa almış olur ve kapak açılır, ondaysa geri vermiş olur.
//
// Kart:         ESP32 Dev Module
// Kütüphaneler: MFRC522 (miguelbalboa), ESP32Servo, ArduinoJson
// Bağlantı:     baglanti-semasi.svg

#include <ArduinoJson.h>
#include <ESP32Servo.h>
#include <HTTPClient.h>
#include <MFRC522.h>
#include <SPI.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>

#include "ayarlar.h"
#include "sertifikalar.h"

// Hangi parça hangi bacağa bağlı
const int KART_SS = 5;
const int KART_RST = 22;
const int SERVO = 13;
const int YESIL_LED = 25;
const int KIRMIZI_LED = 26;
const int BUZZER = 27;

// Servonun duracağı açılar. Kapağına göre bunları değiştir.
const int KILITLI = 0;
const int ACIK = 90;
const int ACIK_KALMA_MS = 6000;

const char* ADRES = "https://tssmqwhksmfwzltciiyx.supabase.co/rest/v1/rpc/kutu_okut";
// Sitede de görünen, herkese açık anahtar. Asıl gizli olan ayarlar.h içindeki kutu anahtarı.
const char* SITE_ANAHTARI = "sb_publishable_IwLvXFcl9EG_nCpscY3B5g_Y9BKRw56";

MFRC522 okuyucu(KART_SS, KART_RST);
Servo kilit;

void bip(int kere, int sure) {
  for (int i = 0; i < kere; i++) {
    digitalWrite(BUZZER, HIGH);
    delay(sure);
    digitalWrite(BUZZER, LOW);
    delay(100);
  }
}

// Kırmızı yanar. Kaç kere öttüğü ne olduğunu söyler, README'de listesi var.
void olmadi(int kacBip) {
  digitalWrite(KIRMIZI_LED, HIGH);
  bip(kacBip, 120);
  delay(1000);
  digitalWrite(KIRMIZI_LED, LOW);
}

void kapagiAc() {
  digitalWrite(YESIL_LED, HIGH);
  bip(1, 200);
  kilit.write(ACIK);
  delay(ACIK_KALMA_MS);
  bip(1, 60);  // kapanıyor, elini çek
  delay(1000);
  kilit.write(KILITLI);
  digitalWrite(YESIL_LED, LOW);
}

bool wifiBaglan() {
  if (WiFi.status() == WL_CONNECTED) return true;
  Serial.print("Wifi baglaniyor");
  WiFi.disconnect();
  WiFi.begin(WIFI_ADI, WIFI_SIFRESI);
  for (int i = 0; i < 30 && WiFi.status() != WL_CONNECTED; i++) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  return WiFi.status() == WL_CONNECTED;
}

// Sertifikanın geçerli olup olmadığına bakmak için saatin doğru olması gerekiyor
bool saatDogru() {
  if (time(nullptr) > 1700000000) return true;
  configTime(0, 0, "pool.ntp.org", "time.google.com");
  for (int i = 0; i < 20 && time(nullptr) < 1700000000; i++) delay(500);
  return time(nullptr) > 1700000000;
}

// Kartın numarasını "04A1B2C3" gibi yazıya çevirir
String kartNumarasi() {
  String numara;
  for (byte i = 0; i < okuyucu.uid.size; i++) {
    if (okuyucu.uid.uidByte[i] < 0x10) numara += "0";
    numara += String(okuyucu.uid.uidByte[i], HEX);
  }
  numara.toUpperCase();
  return numara;
}

// Kartı siteye sorar. "alindi", "verildi", "tanimsiz", "yok", "yetkisiz" ya da "baglanti" döner.
String siteyeSor(const String& kart) {
  if (!wifiBaglan() || !saatDogru()) return "baglanti";

  JsonDocument istek;
  istek["p_anahtar"] = KUTU_ANAHTARI;
  istek["p_kart"] = kart;
  String govde;
  serializeJson(istek, govde);

  WiFiClientSecure baglanti;
  baglanti.setCACert(KOK_SERTIFIKALAR);
  HTTPClient http;
  http.setTimeout(10000);
  if (!http.begin(baglanti, ADRES)) return "baglanti";
  http.addHeader("Content-Type", "application/json");
  http.addHeader("apikey", SITE_ANAHTARI);

  int kod = http.POST(govde);
  String gelen = http.getString();
  http.end();
  Serial.printf("Cevap %d: %s\n", kod, gelen.c_str());
  if (kod != 200) return "baglanti";

  JsonDocument cevap;
  if (deserializeJson(cevap, gelen)) return "baglanti";
  return cevap["durum"] | "baglanti";
}

void setup() {
  Serial.begin(115200);
  pinMode(YESIL_LED, OUTPUT);
  pinMode(KIRMIZI_LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);

  kilit.setPeriodHertz(50);
  kilit.attach(SERVO, 500, 2400);
  kilit.write(KILITLI);

  SPI.begin();
  okuyucu.PCD_Init();
  byte surum = okuyucu.PCD_ReadRegister(MFRC522::VersionReg);
  if (surum == 0x00 || surum == 0xFF) {
    Serial.println("Kart okuyucu bulunamadi, kablolara bak.");
    olmadi(5);
  }

  WiFi.mode(WIFI_STA);
  if (wifiBaglan() && saatDogru()) {
    Serial.println("Hazir, kart okut.");
    bip(2, 60);
  } else {
    Serial.println("Internete baglanamadi, ayarlar.h dosyasina bak.");
    olmadi(4);
  }
}

void loop() {
  if (!okuyucu.PICC_IsNewCardPresent() || !okuyucu.PICC_ReadCardSerial()) {
    delay(50);
    return;
  }
  String kart = kartNumarasi();
  okuyucu.PICC_HaltA();  // kart orada dururken tekrar tekrar okumasın
  Serial.println("Kart: " + kart);

  String durum = siteyeSor(kart);
  if (durum == "alindi" || durum == "verildi") {
    kapagiAc();  // ikisinde de kapak açılır: ya alacak ya da içine koyacak
  } else if (durum == "yok") {
    olmadi(2);
  } else if (durum == "tanimsiz") {
    olmadi(3);
  } else {
    olmadi(4);
  }
}
