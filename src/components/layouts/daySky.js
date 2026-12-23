const SUNRISE = 6;
const SUNSET = 18;

const SKIES = {
  night: "linear-gradient(to bottom, #0e1528 0%, #1a2645 50%, #2f4472 100%)",
  dawn: "linear-gradient(to bottom, #26375d 0%, #5d5a8c 48%, #e2a184 78%, #f3c99b 100%)",
  day: "linear-gradient(to bottom, #2a4f97 0%, #3b68b6 48%, #8fb4e6 80%, #c9dcf5 100%)",
  dusk: "linear-gradient(to bottom, #232f57 0%, #64487f 48%, #dd8064 78%, #f2b27c 100%)",
};

// The sign-in pages turn dark and move the scene to the right in these hours.
// index.html repeats them, because it runs before this file is loaded.
const EVENING_START = 17;
const EVENING_END = 5;

export const isEvening = (date) =>
  date.getHours() >= EVENING_START || date.getHours() < EVENING_END;

const phaseAt = (hour) => {
  if (hour < EVENING_END || hour >= 18.75) return "night";
  if (hour < 7) return "dawn";
  return hour < EVENING_START ? "day" : "dusk";
};

const greetingAt = (hour) => {
  if (hour < 4 || hour >= 18) return "Good evening";
  return hour < 12 ? "Good morning" : "Good afternoon";
};

/** Everything the sign-in scene needs to match a moment of the day. */
export function skyAt(date) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const isSunUp = hour >= SUNRISE && hour < SUNSET;
  // How far the sun (or at night the moon) is along its arc, from 0 to 1.
  const progress = ((isSunUp ? hour - SUNRISE : hour + 24 - SUNSET) % 24) / 12;
  const phase = phaseAt(hour);

  return {
    phase,
    background: SKIES[phase],
    greeting: greetingAt(hour),
    isSunUp,
    x: 8 + progress * 84,
    y: 22 + Math.sin(progress * Math.PI) * 26,
  };
}
