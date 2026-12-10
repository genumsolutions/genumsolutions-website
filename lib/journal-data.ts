// =====================================================================
// journal-data.ts - bundled journal posts used as the offline fallback
// (and seed source) when Supabase is unreachable or not configured.
// The authoritative list lives in the `journal_posts` table.
// =====================================================================
import type { JournalPost } from "./journal";

export const localJournalPosts: JournalPost[] = [
  {
    id: "esp32-beginner-project",
    tag: "Tutorial · Robotics",
    title: "Your first ESP32 project: a calmer way to begin",
    text: "A practical starting point for wiring, flashing, and debugging without the mystery.",
    body: "Most first ESP32 projects fail for reasons that have nothing to do with code. The board is fine, the sensor is fine, and the sketch is fine — but the wiring is one pin off, the serial monitor is on the wrong port, or the power supply browns out the moment the motors spin. The goal of a first build is not to show off. It is to remove the mystery one wire at a time.\n\nStart with a board, a USB cable and the Arduino IDE, and nothing else. Flash the simplest possible sketch that blinks the on-board LED. When that works, you have proved the toolchain, the cable and the board together. Only then add a sensor, and test it on its own before it shares a breadboard with anything else.\n\nThe next step is usually a motor. Motors are the part that surprises people: they draw far more current than the board can supply, and they inject electrical noise that can reset the ESP32. Use a driver board, give the motors their own power supply, and join the grounds. If the board reboots when a motor starts, that is not a software bug — it is a power and grounding problem, and no amount of code will fix it.\n\nFinally, write down what you changed. A short notebook — pin numbers, baud rate, which library version, what the error said — turns a frustrating afternoon into a repeatable process. The GENUM 4WD4M kit is built around exactly this rhythm: one thing at a time, prove it, then add the next. Calm is not a personality trait here; it is a method.",
  },
  {
    id: "edge-ai-close-to-decision",
    tag: "Field note · AI",
    title: "Edge AI is useful when the decision needs to stay close",
    text: "A grounded look at local inference, latency, privacy, and why not every sensor needs a cloud dashboard.",
    body: "Cloud AI is excellent when the answer can wait. It is less excellent when the answer has to arrive in the same second as the event, when the network is intermittent, or when the data should never leave the building. Edge AI is not a smaller version of the cloud. It is a different design question: which decision has to be made here, and which can be sent away?\n\nA camera that counts people at a door does not need to upload every frame. It needs to decide, locally, whether a person crossed a line, and then send one small event. A pump that detects a dry run needs to stop the motor now, not after a round trip to a server. In both cases the useful unit is a decision, not a data stream.\n\nThis is where latency and privacy stop being abstract. If a sensor decision changes a motor, a 300 ms round trip is already too slow. If the data belongs to a student or a patient, sending it to a remote dashboard may be the wrong default even when the bandwidth is free. Keeping the decision close is often the simpler architecture: fewer moving parts, fewer credentials, and a system that keeps working when the internet does not.\n\nNone of this means the cloud disappears. It means the cloud becomes the place for history, coordination and dashboards, while the device owns the moment. Design the split deliberately and you get a system that is both faster and easier to trust.",
  },
  {
    id: "teaching-automation-nepal",
    tag: "Learning · Nepal",
    title: "How to teach automation without making promises it cannot keep",
    text: "A human-centered workshop format built around critical thinking, testing, and responsible use.",
    body: "Automation is easy to sell with big numbers and hard to teach honestly. A workshop that promises a fully automated factory by Friday teaches students to mistrust the subject. A better format starts with what automation cannot do: it cannot fix a broken process, it cannot replace judgement it was never given, and it cannot be safer than the people who maintain it.\n\nIn our Nepal workshops we begin with a manual process — sorting, counting, moving something from one place to another. Students time it, count the errors and write down where a person had to decide. Only then do they build a small automated version. The comparison is the lesson: the machine is faster at the repeated part and worse at the exception, and the design has to respect both.\n\nThe second principle is testing as a habit, not a final step. Every group runs its build against normal cases, edge cases and one deliberate failure. A robot that stops safely when a sensor disconnects is more valuable than one that never breaks in a demo. Students learn to ask “what happens when this goes wrong?” before they ask “how fast is it?”\n\nFinally, we talk about responsibility. Who is accountable when the machine makes a mistake? What data does it collect, and who can see it? These are not advanced topics to leave for university. They are the difference between training operators and training engineers. Taught this way, automation stops being magic and becomes a craft students can question — and that is exactly what the country needs.",
  },
];
