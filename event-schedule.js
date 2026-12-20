// All timestamps are in Las Vegas local time with the applicable UTC offset.
// retireAt is midnight AFTER Sunday, not the opening or closing time of the show.
const schedule = [
    { id: "2027-02-06", code: "FEB27", startAt: "2027-02-06T11:00:00-08:00", sundayAt: "2027-02-07T11:00:00-08:00", retireAt: "2027-02-08T00:00:00-08:00" },
    { id: "2027-03-06", code: "MAR27", startAt: "2027-03-06T11:00:00-08:00", sundayAt: "2027-03-07T11:00:00-08:00", retireAt: "2027-03-08T00:00:00-08:00" },
    { id: "2027-05-08", code: "MAY27", startAt: "2027-05-08T11:00:00-07:00", sundayAt: "2027-05-09T11:00:00-07:00", retireAt: "2027-05-10T00:00:00-07:00" },
].map(event => ({
    id: event.id,
    code: event.code,
    start: new Date(event.startAt),
    sunday: new Date(event.sundayAt),
    retire: new Date(event.retireAt),
})).sort((a, b) => a.start - b.start);

const timeZone = "America/Los_Angeles";
const dateRange = new Intl.DateTimeFormat("en-US", {
    month: "long", day: "numeric", year: "numeric", timeZone,
});
const fullDay = new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric", timeZone,
});


const checkoutEventKey = "VegasTCGExchange.checkoutEvent";

function featuredEventAt(now = Date.now()) {
    return schedule.find(event => now < event.retire.getTime()) ?? null;
}

function rememberCheckoutEvent(event) {
    try { sessionStorage.setItem(checkoutEventKey, event.id); } catch { /* storage may be unavailable */ }
}

function registrationEventAt(now = Date.now()) {
    let id;
    try { id = sessionStorage.getItem(checkoutEventKey); } catch { /* use the current event */ }
    return schedule.find(event => event.id === id) ?? featuredEventAt(now);
}

function clearCheckoutEvent() {
    try { sessionStorage.removeItem(checkoutEventKey); } catch { /* storage may be unavailable */ }
}
