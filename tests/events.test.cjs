const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const markup = read("index.html");
const ids = new Map([...markup.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, {
    hidden: false, textContent: "", children: [],
    querySelector() { return { addEventListener() {} }; },
    replaceChildren(...children) { this.children = children; },
}]));
let now = Date.parse("2026-12-20T22:00:00Z");
let tick;
class Clock extends Date { static now() { return now; } }
const storage = new Map();
const context = vm.createContext({
    Date: Clock,
    sessionStorage: { setItem: (k,v) => storage.set(k,v), getItem: k => storage.get(k), removeItem: k => storage.delete(k) },
    document: { getElementById: id => ids.get(id), createElement: () => ({}) },
    setInterval: (fn, interval) => { assert.equal(interval, 1000); tick = fn; },
});
vm.runInContext(read("event-schedule.js"), context);
vm.runInContext(read("events.js"), context);
const get = id => ids.get(id);
// One page session: the interval alone must switch banner, list and event details.
for (const [instant, month, timer, later] of [
    ["2026-12-20T22:00:00Z", "February", true, ["March", "May"]],
    ["2027-02-06T18:59:59Z", "February", true, ["March", "May"]],
    ["2027-02-06T19:00:00Z", "February", false, ["March", "May"]],
    ["2027-02-08T07:59:59Z", "February", false, ["March", "May"]],
    ["2027-02-08T08:00:00Z", "March", true, ["May"]],
    ["2027-03-07T01:01:00Z", "March", false, ["May"]],
    ["2027-03-08T07:59:59Z", "March", false, ["May"]],
    ["2027-03-08T08:00:00Z", "May", true, []],
    ["2027-05-08T17:59:59Z", "May", true, []],
    ["2027-05-08T18:00:00Z", "May", false, []],
    ["2027-05-10T06:59:59Z", "May", false, []],
    ["2027-05-10T07:00:00Z", null, false, []],
]) {
    now = Date.parse(instant);
    tick();
    assert.equal(get("event-banner").hidden, !month, instant);
    assert.equal(get("featured-details").hidden, !month, instant);
    assert.equal(get("event-reservations").hidden, !month, instant);
    assert.equal(get("no-events").hidden, Boolean(month), instant);
    assert.deepEqual(get("later-weekend-list").children.map(el => el.textContent.split(" ")[0]), later);
    assert.equal(get("later-weekends").hidden, later.length === 0);
    if (!month) continue;
    assert.equal(get("event-timer").hidden, !timer, instant);
    assert.match(get("featured-date").textContent, new RegExp(month));
    assert.match(get("reservation-date").textContent, new RegExp(month));
    assert.match(get("event-banner-date").textContent, new RegExp(month));
    assert.match(get("event-saturday").textContent, new RegExp("Saturday, " + month));
    assert.match(get("event-sunday").textContent, new RegExp("Sunday, " + month));
}
assert.match(markup, /https:\/\/buy\.stripe\.com\//);
assert.doesNotMatch(markup + read("r3gistration/index.html"), /September|2026|SEP26/i);
now = Date.parse("2027-02-07T23:00:00Z");
vm.runInContext("rememberCheckoutEvent(featuredEventAt())", context);
now = Date.parse("2027-02-08T08:00:00Z");
assert.equal(vm.runInContext("registrationEventAt().code", context), "FEB27");
vm.runInContext("clearCheckoutEvent()", context);
assert.equal(vm.runInContext("registrationEventAt().code", context), "MAR27");
now = Date.parse("2027-05-10T07:00:00Z");
assert.equal(vm.runInContext("registrationEventAt()", context), null);
assert.doesNotMatch(read("r3gistration/index.html"), /id="(?:days|hours|minutes|seconds)"/);
console.log("Schedule, countdown boundaries, automatic rollover, empty state, and shared checkout and registration passed.");
