const banner = document.getElementById("event-banner");
const title = document.getElementById("event-banner-title");
const timer = document.getElementById("event-timer");
const summary = document.getElementById("featured-details");
const futureSection = document.getElementById("later-weekends");
const futureList = document.getElementById("later-weekend-list");
const emptyState = document.getElementById("no-events");
const featuredDate = document.getElementById("featured-date");
const topDate = document.getElementById("event-banner-date");
const saturday = document.getElementById("event-saturday");
const sunday = document.getElementById("event-sunday");
const tiles = ["days", "hours", "minutes", "seconds"].map(id => document.getElementById(id));
const reservations = document.getElementById("event-reservations");
const reserveLink = reservations.querySelector(".reserve-button");
let previousEvent;

reserveLink.addEventListener("click", (e) => {
    if (featuredEventAt() !== previousEvent || !previousEvent) {
        e.preventDefault();
        updateSchedule();
        return;
    }
    rememberCheckoutEvent(previousEvent);
});

function updateSchedule(now = Date.now()) {
    const featured = featuredEventAt(now);
    const index = schedule.indexOf(featured);
    if (featured !== previousEvent || previousEvent === undefined) {
        previousEvent = featured;
        banner.hidden = !featured;
        summary.hidden = !featured;
        reservations.hidden = !featured;
        emptyState.hidden = Boolean(featured);
        const later = featured ? schedule.slice(index + 1) : [];
        futureSection.hidden = later.length === 0;
        futureList.replaceChildren(...later.map(event => {
            const item = document.createElement("li");
            item.textContent = dateRange.formatRange(event.start, event.sunday);
            return item;
        }));
        if (featured) {
            const dates = dateRange.formatRange(featured.start, featured.sunday);
            topDate.textContent = "Vegas TCG Exchange — " + dates;
            featuredDate.textContent = dates;
            document.getElementById("reservation-date").textContent = dates;
            saturday.textContent = fullDay.format(featured.start) + ":";
            sunday.textContent = fullDay.format(featured.sunday) + ":";
        }
    }
    if (!featured) return;

    const diff = featured.start.getTime() - now;
    timer.hidden = diff <= 0;
    title.textContent = diff > 0 ? "EVENT COUNTDOWN" : "THIS WEEKEND";
    if (diff <= 0) return;

    const seconds = Math.ceil(diff / 1000);
    const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
        Math.floor(seconds / 60) % 60, seconds % 60];
    tiles.forEach((tile, i) => { tile.textContent = String(values[i]).padStart(2, "0"); });
}

updateSchedule();
setInterval(updateSchedule, 1000);
