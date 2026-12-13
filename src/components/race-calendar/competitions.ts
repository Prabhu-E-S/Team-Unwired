export const CALENDAR_YEAR = 2027;

type Schedule = { start: string; end: string } | { estimate: string };

type Competition = {
  code: string;
  name: string;
  venue: string;
  location: string;
  vehiclePhoto: { src: string; position: string; rotateCounterclockwise?: boolean };
  schedule: Schedule;
};

export const competitions: readonly Competition[] = [
  {
    code: "FB2027",
    name: "Formula Bharat",
    venue: "Kari Motor Speedway",
    location: "Coimbatore",
    vehiclePhoto: { src: "/assets/FB-27.jpeg", position: "50% 50%", rotateCounterclockwise: true },
    schedule: { start: "2027-01-19", end: "2027-01-24" },
  },
  {
    code: "ATVC",
    name: "Aravalli Terrain Vehicle Championship",
    venue: "Monark University",
    location: "Gujarat",
    vehiclePhoto: { src: "/assets/ATVC.jpeg", position: "50% 48%" },
    schedule: { estimate: "Late March" },
  },
  {
    code: "SAE SUPRA",
    name: "SAE Supra",
    venue: "Buddh International Circuit",
    location: "Greater Noida, Delhi NCR",
    vehiclePhoto: { src: "/assets/achievements/supra-2025.jpg", position: "50% 62%" },
    schedule: { start: "2027-08-25", end: "2027-08-28" },
  },
];

const dateRange = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: "Asia/Kolkata",
});

export const DAY_MS = 24 * 60 * 60 * 1000;
export const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

function midnightIST(date: string) {
  return Date.parse(`${date}T00:00:00+05:30`);
}

export function formatSchedule(schedule: Schedule) {
  if ("estimate" in schedule) return `${schedule.estimate} · Dates TBC`;
  // Node and browsers can use different spaces around the date range dash.
  return dateRange.formatRange(midnightIST(schedule.start), midnightIST(schedule.end)).replace(/\s+/g, " ");
}

export const datedCompetitions = competitions.flatMap(({ name, schedule }) => {
  if ("estimate" in schedule) return [];
  return [{
    name,
    start: midnightIST(schedule.start),
    end: midnightIST(schedule.end) + DAY_MS,
  }];
});
