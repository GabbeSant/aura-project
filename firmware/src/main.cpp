#include <Arduino.h>
#include <SPI.h>
#include <MFRC522.h>
// --- PINAGEM RC522 ---
#define SS_PIN 21
#define RST_PIN 22
// --- LEDs VERDES (Acerto) ---
#define LED_GREEN_1 25
#define LED_GREEN_2 26
#define LED_GREEN_3 27
// --- LEDs VERMELHOS (Erro) ---
#define LED_RED_1 33
#define LED_RED_2 32
#define LED_RED_3 14
// A copia publica compila sem credenciais e rejeita todas as cartas.
#if __has_include("cards.local.h")
#include "cards.local.h"
#else
#include "cards.example.h"
#endif
// --- RC522 ---
MFRC522 rfid(SS_PIN, RST_PIN);
String getUID(MFRC522::Uid uid) {
  String s = "";
  for (byte i = 0; i < uid.size; i++) {
    if (uid.uidByte[i] < 0x10) s += "0";
    s += String(uid.uidByte[i], HEX);
    if (i < uid.size - 1) s += " ";
  }
  s.toUpperCase();
  return s;
}
void acenderLEDsVerdes(int tempo) {
  Serial.println("💚 ACENDENDO LEDs VERDES");
  digitalWrite(LED_GREEN_1, HIGH);
  digitalWrite(LED_GREEN_2, HIGH);
  digitalWrite(LED_GREEN_3, HIGH);
  delay(tempo);
  digitalWrite(LED_GREEN_1, LOW);
  digitalWrite(LED_GREEN_2, LOW);
  digitalWrite(LED_GREEN_3, LOW);
  Serial.println("💚 LEDs VERDES APAGADOS");
}
void acenderLEDsVermelhos(int tempo) {
  Serial.println("❤️ ACENDENDO LEDs VERMELHOS");
  digitalWrite(LED_RED_1, HIGH);
  digitalWrite(LED_RED_2, HIGH);
  digitalWrite(LED_RED_3, HIGH);
  delay(tempo);
  digitalWrite(LED_RED_1, LOW);
  digitalWrite(LED_RED_2, LOW);
  digitalWrite(LED_RED_3, LOW);
  Serial.println("❤️ LEDs VERMELHOS APAGADOS");
}
void testarTodosLEDs() {
  Serial.println("🔧 TESTANDO TODOS LEDs");
  digitalWrite(LED_GREEN_1, HIGH);
  digitalWrite(LED_GREEN_2, HIGH);
  digitalWrite(LED_GREEN_3, HIGH);
  delay(500);
  digitalWrite(LED_GREEN_1, LOW);
  digitalWrite(LED_GREEN_2, LOW);
  digitalWrite(LED_GREEN_3, LOW);
  delay(200);
  digitalWrite(LED_RED_1, HIGH);
  digitalWrite(LED_RED_2, HIGH);
  digitalWrite(LED_RED_3, HIGH);
  delay(500);
  digitalWrite(LED_RED_1, LOW);
  digitalWrite(LED_RED_2, LOW);
  digitalWrite(LED_RED_3, LOW);
  Serial.println("🔧 TESTE CONCLUÍDO");
}
void setup() {
  Serial.begin(115200);
  delay(1000);
  pinMode(LED_GREEN_1, OUTPUT);
  pinMode(LED_GREEN_2, OUTPUT);
  pinMode(LED_GREEN_3, OUTPUT);
  pinMode(LED_RED_1, OUTPUT);
  pinMode(LED_RED_2, OUTPUT);
  pinMode(LED_RED_3, OUTPUT);
  digitalWrite(LED_GREEN_1, LOW);
  digitalWrite(LED_GREEN_2, LOW);
  digitalWrite(LED_GREEN_3, LOW);
  digitalWrite(LED_RED_1, LOW);
  digitalWrite(LED_RED_2, LOW);
  digitalWrite(LED_RED_3, LOW);
  SPI.begin(18, 19, 23, SS_PIN);
  rfid.PCD_Init();
  Serial.println("\n🚀 ESP32 INICIADO - PRONTO PARA COMANDOS!");
  testarTodosLEDs();
}
void loop() {
  if (Serial.available() > 0) {
    String comando = Serial.readStringUntil('\n');
    comando.trim();

    Serial.print("📨 COMANDO: ");
    Serial.println(comando);

    if (comando == "ACERTOU") {
      acenderLEDsVerdes(1000);
    }
    else if (comando == "ERROU") {
      acenderLEDsVermelhos(1000);
    }
    else if (comando == "TESTE_LEDS") {
      testarTodosLEDs();
    }
    else {
      Serial.println("⚠️ COMANDO DESCONHECIDO");
    }
  }
  // RFID (mantido)
  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;
  String uidStr = getUID(rfid.uid);

  if (uidStr == UID_ELEFANTE) {
    Serial.println("UNLOCK_FURRY1");
  }
  else if (uidStr == UID_MACACO) {
    Serial.println("UNLOCK_FURRY2");
  }
  else if (uidStr == UID_CORUJA) {
    Serial.println("UNLOCK_FURRY3");
  }
  else {
    Serial.println("UNKNOWN_CARD");
  }
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  delay(1000);
}