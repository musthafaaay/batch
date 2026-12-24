// Batch schedule uses the browser's local time (24-hour clock).
const batches = [
  { name: "Batch A", startHour: 9, endHour: 12 },
  { name: "Batch B", startHour: 12, endHour: 15 },
  { name: "Batch C", startHour: 15, endHour: 18 },
];

let warningNotifiedFor = null;

const $ = (id) => document.getElementById(id);
const pad = (number) => String(number).padStart(2, "0");
const formatTime = (hour) => `${pad(hour)}:00`;

function formatCountdown(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function updateController() {
  const now = new Date();
  const secondsNow = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  $("live-clock").textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const activeBatch = batches.find((batch) =>
    secondsNow >= batch.startHour * 3600 && secondsNow < batch.endHour * 3600
  );

  const card = $("controller-card");
  const nextBatch = batches.find((batch) => secondsNow < batch.startHour * 3600);

  if (activeBatch) {
    card.classList.remove("is-waiting", "is-finished");
    $("state-label").textContent = "Current batch";
    $("state-pill").textContent = "LIVE NOW";
    $("batch-overline").textContent = "CURRENT BATCH";
    $("batch-name").textContent = activeBatch.name;
    $("batch-range").textContent = `${formatTime(activeBatch.startHour)} — ${formatTime(activeBatch.endHour)}`;
    $("countdown-label").textContent = "TIME REMAINING";

    const endSeconds = activeBatch.endHour * 3600;
    const secondsLeft = Math.max(0, endSeconds - secondsNow);
    const warningBanner = $("warning-banner");
    const warningKey = `${now.toDateString()}-${activeBatch.name}`;
    if (secondsLeft <= 120 && secondsLeft > 0) {
      warningBanner.hidden = false;
      warningBanner.querySelector(".warning-message").textContent = `2-minute warning · ${activeBatch.name} ends in ${formatCountdown(secondsLeft)}.`;
      if (warningNotifiedFor !== warningKey) {
        warningNotifiedFor = warningKey;
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("2-minute warning", { body: `${activeBatch.name} ends in 2 minutes.` });
        }
      }
    } else {
      warningBanner.hidden = true;
    }
    const length = (activeBatch.endHour - activeBatch.startHour) * 3600;
    const elapsed = secondsNow - activeBatch.startHour * 3600;
    const percent = Math.floor((elapsed / length) * 100);

    $("countdown").textContent = formatCountdown(secondsLeft);
    $("progress-text").textContent = `${percent}%`;
    $("progress-bar").style.width = `${percent}%`;
    $("footnote").textContent = "Schedule uses your device’s local time.";
    return;
  }

  $("progress-text").textContent = "—";
  $("progress-bar").style.width = "0%";

  if (nextBatch) {
    card.classList.remove("is-finished");
    card.classList.add("is-waiting");
    $("state-label").textContent = "Waiting for batch";
    $("state-pill").textContent = "UP NEXT";
    $("batch-overline").textContent = "NEXT SESSION";
    $("batch-name").textContent = nextBatch.name;
    $("batch-range").textContent = `${formatTime(nextBatch.startHour)} — ${formatTime(nextBatch.endHour)}`;
    $("countdown-label").textContent = "STARTS IN";
    $("countdown").textContent = formatCountdown(nextBatch.startHour * 3600 - secondsNow);
    $("footnote").textContent = "Waiting for the next scheduled batch.";
  } else {
    card.classList.remove("is-waiting");
    card.classList.add("is-finished");
    $("state-label").textContent = "No active batch";
    $("state-pill").textContent = "SCHEDULE ENDED";
    $("batch-overline").textContent = "ALL SESSIONS COMPLETE";
    $("batch-name").textContent = "See you tomorrow";
    $("batch-range").textContent = `${formatTime(batches[0].startHour)} tomorrow`;
    $("countdown-label").textContent = "NEXT SESSION";
    $("countdown").textContent = "--:--:--";
    $("footnote").textContent = "Today's schedule is complete.";
  }
}

updateController();
setInterval(updateController, 1000);
