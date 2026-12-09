// =====================================================================
// programs-data.ts - bundled training-programs / pilot-costs /
// curriculum-highlights data used as the offline fallback (and seed
// source) when Supabase is unreachable or not configured. The
// authoritative lists live in the DB tables seeded from this file.
// =====================================================================

export type TrainingProgram = {
  title: string;
  audience: string;
  description: string;
  duration: string;
  outcome: string;
};

export type TrainingProgramRow = TrainingProgram & { id: string; sortOrder: number };

export type PilotCostRow = {
  id: string;
  item: string;
  cost: string;
  note: string;
  sortOrder: number;
};

export type CurriculumHighlightRow = {
  id: string;
  ageBand: string;
  items: string[];
  sortOrder: number;
};

export type CurriculumProject = {
  id: string;
  title: string;
  description: string;
  materials?: string;
};

export type CurriculumProjectRow = CurriculumProject & { sortOrder: number };

export const localTrainingPrograms: TrainingProgramRow[] = [
  {
    id: "k5-robotics-foundations",
    title: "K–5 Robotics Foundations",
    audience: "Elementary schools · 3-classroom pilot",
    description:
      "ESP32 starter kits, grade-mapped lessons, teacher training, coaching, and a pilot report for 30 student kits.",
    duration: "13-week pilot + months 4–12 support",
    outcome: "30 kits · 36 curriculum units · measurable pilot report",
    sortOrder: 1,
  },
  {
    id: "stem-master-package",
    title: "STEM Master Package",
    audience: "Schools, NGOs, workshops, and private clients",
    description:
      "A reusable package combining the 100+ project catalog, curriculum guide, robotics manuals, six-stream activities, presentation material, and implementation notes.",
    duration: "Digital delivery or workshop deployment",
    outcome: "Age-banded projects · teacher notes · demos · assessment prompts",
    sortOrder: 2,
  },
  {
    id: "esp32-robotics-lab",
    title: "ESP32 Robotics Lab",
    audience: "Clubs, makerspaces, and secondary learners",
    description:
      "Build and test modular robot cars across Bluetooth, Wi-Fi, OLED, path following, and obstacle avoidance modes.",
    duration: "Half-day to multi-session lab",
    outcome: "Working build · firmware workflow · safety and troubleshooting practice",
    sortOrder: 3,
  },
  {
    id: "teacher-enablement-workshop",
    title: "Teacher Enablement Workshop",
    audience: "Up to 6 teachers per workshop",
    description:
      "Assembly, classroom management, lesson delivery, assessment, and practical troubleshooting using the GENUM kit system.",
    duration: "One full day + two virtual coaching sessions",
    outcome: "Teacher confidence target ≥ 4/5 · first lesson delivered",
    sortOrder: 4,
  },
];

export const localPilotCosts: PilotCostRow[] = [
  {
    id: "30-classroom-kits",
    item: "30 classroom kits",
    cost: "NPR 3,60,000",
    note: "10 kits per classroom × 3 classrooms at the illustrative bulk rate",
    sortOrder: 1,
  },
  {
    id: "storage-and-charging",
    item: "Storage and charging",
    cost: "NPR 40,000",
    note: "Caddies, charging or USB hub, and spare-parts handling",
    sortOrder: 2,
  },
  {
    id: "shipping-and-handling",
    item: "Shipping and handling",
    cost: "NPR 26,000",
    note: "Valley delivery included; nationwide courier confirmed by destination",
    sortOrder: 3,
  },
  {
    id: "on-site-teacher-workshop",
    item: "On-site teacher workshop",
    cost: "NPR 1,60,000",
    note: "One full-day session for up to 6 teachers",
    sortOrder: 4,
  },
  {
    id: "virtual-coaching",
    item: "Virtual coaching",
    cost: "NPR 54,000",
    note: "Two 90-minute sessions in months 1 and 3",
    sortOrder: 5,
  },
  {
    id: "curriculum-subscription",
    item: "Curriculum subscription",
    cost: "NPR 72,000",
    note: "12 months × 3 classrooms × NPR 2,000 per classroom/month",
    sortOrder: 6,
  },
  {
    id: "dashboard-and-secure-relay",
    item: "Dashboard and secure relay setup",
    cost: "NPR 48,000",
    note: "One-time setup for lesson distribution and oversight",
    sortOrder: 7,
  },
  {
    id: "pilot-support-and-report",
    item: "Pilot support and report",
    cost: "NPR 80,000",
    note: "Coordination, data collection, feedback, and recommendations",
    sortOrder: 8,
  },
];

export const localCurriculumHighlights: CurriculumHighlightRow[] = [
  {
    id: "ages-5-7",
    ageBand: "Ages 5–7",
    items: ["Baking soda volcano", "Rainbow walking water", "Balloon rocket", "Paper helicopter"],
    sortOrder: 1,
  },
  {
    id: "ages-8-10",
    ageBand: "Ages 8–10",
    items: ["Lemon battery", "Paper circuit card", "Bristlebot", "Scratch maze game"],
    sortOrder: 2,
  },
  {
    id: "ages-11-12",
    ageBand: "Ages 11–12",
    items: [
      "Light-following robot",
      "Soil moisture alarm",
      "Line-following robot",
      "Weather station",
    ],
    sortOrder: 3,
  },
];

export const localCurriculumProjects: CurriculumProjectRow[] = [
  {
    id: "touch-sensor",
    title: "1. Touch sensor",
    description:
      "Students learn to make a system that turns a LED or bulb on only when we touch the wires; they also learn about the working of transistors.",
    materials:
      "BC 547 transistor (2), LED (1), resistor 220 ohm, battery 9V, jumper wires, breadboard, relay, Arduino UNO, touch sensor module",
    sortOrder: 1,
  },
  {
    id: "street-light",
    title: "2. Street light",
    description:
      "Students learn to make a system that turns a LED or bulb on only when it is dark and remains off during the day.",
    materials:
      "BC 547 / BD 139 / BD 140 transistors, LED, resistors, battery 9V, Arduino UNO, relay module, adapter 12V",
    sortOrder: 2,
  },
  {
    id: "smart-dustbin",
    title: "3. Smart dustbin",
    description:
      "Students learn to make a smart dustbin that opens the lid when a hand is brought near the sensor and closes after 5 seconds.",
    materials: "LED, jumper wires, Arduino UNO, servo motor, ultrasonic sensor, adapter 12V",
    sortOrder: 3,
  },
  {
    id: "smart-water-tank",
    title: "4. Smart water tank",
    description:
      "Students learn to make a smart water tank that turns the pump on when the water level is low and off when full.",
    materials: "LED, Arduino UNO, relay module, ultrasonic sensor, adapter 12V, water pump",
    sortOrder: 4,
  },
  {
    id: "smart-irrigation",
    title: "5. Smart irrigation system",
    description:
      "Students learn to make a system that turns the pump on when the land is dry and off when wet, using a soil moisture sensor.",
    materials: "LED, Arduino UNO, relay module, soil moisture sensor, adapter 12V, water pump",
    sortOrder: 5,
  },
  {
    id: "voice-controlled-fan",
    title: "6. Voice controlled fan",
    description:
      "Students learn to make a system that turns a fan on when we speak near a microphone.",
    materials:
      "LED, Arduino UNO, motor driver, condenser microphone, adapter 12V, DC motor, propeller",
    sortOrder: 6,
  },
  {
    id: "mobile-controlled-light",
    title: "7. Mobile controlled light",
    description:
      "Students learn to make a lighting system controlled by an app they build themselves.",
    materials: "LED, resistor 220 ohm, NodeMCU, relay module, charging cable, DC switch",
    sortOrder: 7,
  },
  {
    id: "mobile-controlled-car",
    title: "8. Mobile controlled car",
    description:
      "Students learn to make a car controlled by an app, moving front, back, left and right.",
    materials:
      "NodeMCU, motor driver, BO motor (4), wheels (4), battery holder 3-cell, lithium-ion battery (3)",
    sortOrder: 8,
  },
  {
    id: "obstacle-avoiding-car",
    title: "9. Obstacle avoiding car",
    description:
      "Students learn to make a car that stops 10 cm before an obstacle and turns randomly.",
    materials:
      "Arduino UNO, ultrasonic sensor, motor driver, BO motor (4), wheels (4), battery holder 3-cell",
    sortOrder: 9,
  },
  {
    id: "path-following-car",
    title: "10. Path following car",
    description:
      "Students learn to make a car that follows a black-tape path on a white sheet using IR sensors.",
    materials:
      "Arduino UNO, IR sensor (2), motor driver, BO motor (4), wheels (4), battery holder 3-cell",
    sortOrder: 10,
  },
  {
    id: "human-following-car",
    title: "11. Human following car",
    description:
      "Students learn to make a car that follows a person standing 10-30 cm in front of it.",
    materials:
      "Arduino UNO, ultrasonic sensor, motor driver, BO motor (4), wheels (4), battery holder 3-cell",
    sortOrder: 11,
  },
  {
    id: "blind-stick",
    title: "12. Blind stick",
    description:
      "Students learn to make a stick for blind people that sounds an alarm when an obstacle is near.",
    materials: "Arduino Nano, buzzer, ultrasonic sensor, Lipo battery 5V",
    sortOrder: 12,
  },
  {
    id: "blind-goggle",
    title: "13. Blind goggle",
    description:
      "Students learn to make a goggle for blind people that sounds an alarm when an obstacle is near.",
    materials: "Arduino Nano, buzzer, ultrasonic sensor, Lipo battery 5V",
    sortOrder: 13,
  },
  {
    id: "weather-station",
    title: "14. Weather station",
    description:
      "Students learn to make a weather station that reads temperature and humidity and displays them.",
    materials: "Arduino UNO, OLED display, DHT 11 sensor, adapter 12V",
    sortOrder: 14,
  },
  {
    id: "smart-water-tap",
    title: "15. Smart water tap",
    description:
      "Students learn to make a tap that turns on when hands are placed near the sensor.",
    materials: "Arduino UNO, relay module, IR sensor, adapter 12V, water pump",
    sortOrder: 15,
  },
  {
    id: "security-system",
    title: "16. Security system (keypad, RFID, fingerprint)",
    description:
      "Students learn to make a security system for an electric door lock controlled by keypad, RFID or fingerprint.",
    materials:
      "Arduino UNO (3), servo motor (3), electric door lock, keypad, RFID, fingerprint module",
    sortOrder: 16,
  },
  {
    id: "motor",
    title: "17. Motor",
    description: "Students learn to make a motor on their own using a coil and a magnet.",
    materials: "Magnet, insulated copper wire, battery 9V, DC switch",
    sortOrder: 17,
  },
  {
    id: "buzzer-game",
    title: "18. Buzzer game",
    description:
      "Students learn to make a buzzer game where touching the metal strip makes a noise.",
    materials: "LED (2), metal strip, battery 9V, buzzer, DC switch",
    sortOrder: 18,
  },
  {
    id: "cup-bug-robot",
    title: "19. Cup robot / Bug robot",
    description: "Students learn to make simple robots using DC and BO motors.",
    materials: "LED (2), DC motor (2), BO motor (3), battery 9V (6), DC switch (5)",
    sortOrder: 19,
  },
  {
    id: "cart-robot",
    title: "20. Cart robot",
    description:
      "Students learn to make a cart robot resembling a person pulling a cart, using BO motor and 3D-printed parts.",
    materials: "3D-printed casing, BO motor (2), battery 9V (2)",
    sortOrder: 20,
  },
  {
    id: "robotic-finger",
    title: "21. Robotic finger",
    description: "Students learn to make a robotic finger that can grab and pick objects.",
    materials: "3D-printed casing, NodeMCU, servo motor (2), Lipo battery 5V, potentiometer module",
    sortOrder: 21,
  },
  {
    id: "robotic-arm",
    title: "22. Robotic arm",
    description: "Students learn to make a robotic arm for industries, controlled by a mobile app.",
    materials:
      "3D-printed casing, NodeMCU, servo motor (6), Lipo battery 5V, voltage regulator, adapter 12V",
    sortOrder: 22,
  },
  {
    id: "ninja-robot",
    title: "23. Ninja robot",
    description:
      "Students learn to make a robot that switches between walking on feet and rolling on wheels, controlled by app.",
    materials: "3D-printed casing, NodeMCU, servo motor (6), Lipo battery 5V, voltage regulator",
    sortOrder: 23,
  },
  {
    id: "spider-robot",
    title: "24. Spider robot",
    description:
      "Students learn to make a six-legged spider robot with various moves, controlled by app.",
    materials: "3D-printed casing, NodeMCU, servo motor (6), Lipo battery 5V, voltage regulator",
    sortOrder: 24,
  },
  {
    id: "drone",
    title: "25. Drone",
    description: "Students learn to assemble and fly a drone.",
    materials:
      "3D-printed casing, flight controller, brushless motor (4), propeller (4), BMS, Lipo battery 12V, remote control",
    sortOrder: 25,
  },
  {
    id: "can-sat",
    title: "26. CanSat",
    description:
      "Students learn to make a satellite that fits inside a can, deployed by drone with a parachute, sending atmosphere readings to a ground station.",
    materials:
      "3D-printed casing, NodeMCU, dust/temperature/pressure sensors, PCB board, jumper wires",
    sortOrder: 26,
  },
];
