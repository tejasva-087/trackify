export const FIXED_NOW_ISO = "2026-10-12T08:00:00+05:30";

export const CATEGORIES = [
  "Explicit",
  "Relative",
  "Vague",
  "Multi-event",
  "Recurring",
];

const d = (day, hhmm) =>
  `2026-10-${String(day).padStart(2, "0")}T${hhmm}:00+05:30`;

export const TESTSET = [
  // ---- Explicit ----
  {
    id: "E1",
    category: "Explicit",
    text: "Project meeting on October 14 from 3 PM to 4 PM.",
    gold: [
      { title: "Project meeting", start: d(14, "15:00"), end: d(14, "16:00") },
    ],
  },
  {
    id: "E2",
    category: "Explicit",
    text: "Dentist appointment on October 16, 2026 from 4:30 PM to 5:30 PM.",
    gold: [
      {
        title: "Dentist appointment",
        start: d(16, "16:30"),
        end: d(16, "17:30"),
      },
    ],
  },
  {
    id: "E3",
    category: "Explicit",
    text: "Hackathon team session on 17 October from 10 AM to 2 PM.",
    gold: [
      {
        title: "Hackathon team session",
        start: d(17, "10:00"),
        end: d(17, "14:00"),
      },
    ],
  },
  {
    id: "E4",
    category: "Explicit",
    text: "Submit the ML assignment on October 15 from 9 PM to 10 PM.",
    gold: [
      {
        title: "Submit ML assignment",
        start: d(15, "21:00"),
        end: d(15, "22:00"),
      },
    ],
  },
  {
    id: "E5",
    category: "Explicit",
    text: "Conference all day on October 20.",
    gold: [
      {
        title: "Conference",
        allDay: true,
        start: "2026-10-20",
        end: "2026-10-20",
      },
    ],
  },

  // ---- Relative ----
  {
    id: "R1",
    category: "Relative",
    text: "Lunch with Riya tomorrow from 1 PM to 2 PM.",
    gold: [
      { title: "Lunch with Riya", start: d(13, "13:00"), end: d(13, "14:00") },
    ],
  },
  {
    id: "R2",
    category: "Relative",
    text: "Call the bank the day after tomorrow at 11 AM for 30 minutes.",
    gold: [
      { title: "Call the bank", start: d(14, "11:00"), end: d(14, "11:30") },
    ],
  },
  {
    id: "R3",
    category: "Relative",
    text: "Team standup this Friday from 9:30 to 10:00 AM.",
    gold: [
      { title: "Team standup", start: d(16, "09:30"), end: d(16, "10:00") },
    ],
  },
  {
    id: "R4",
    category: "Relative",
    text: "Library visit tomorrow evening from 6 to 7 PM.",
    gold: [
      { title: "Library visit", start: d(13, "18:00"), end: d(13, "19:00") },
    ],
  },
  {
    id: "R5",
    category: "Relative",
    text: "Gym session today from 6 PM to 7 PM.",
    gold: [
      { title: "Gym session", start: d(12, "18:00"), end: d(12, "19:00") },
    ],
  },

  // ---- Vague (only the date is checked) ----
  {
    id: "V1",
    category: "Vague",
    text: "Dentist appointment sometime Thursday afternoon.",
    gold: [
      {
        title: "Dentist appointment",
        start: d(15, "14:00"),
        end: d(15, "15:00"),
        lenient: true,
      },
    ],
  },
  {
    id: "V2",
    category: "Vague",
    text: "Need to finish the report by Friday.",
    gold: [
      {
        title: "Finish the report",
        start: d(16, "09:00"),
        end: d(16, "10:00"),
        lenient: true,
      },
    ],
  },
  {
    id: "V3",
    category: "Vague",
    text: "Maybe catch a movie on Saturday night.",
    gold: [
      {
        title: "Catch a movie",
        start: d(17, "20:00"),
        end: d(17, "22:00"),
        lenient: true,
      },
    ],
  },
  {
    id: "V4",
    category: "Vague",
    text: "Call mom at some point this Sunday.",
    gold: [
      {
        title: "Call mom",
        start: d(18, "10:00"),
        end: d(18, "11:00"),
        lenient: true,
      },
    ],
  },

  // ---- Multi-event ----
  {
    id: "M1",
    category: "Multi-event",
    text: "Gym tomorrow from 7 to 8 AM, then the DBMS lecture from 9 to 10 AM, and lunch from 1 to 2 PM.",
    gold: [
      { title: "Gym", start: d(13, "07:00"), end: d(13, "08:00") },
      { title: "DBMS lecture", start: d(13, "09:00"), end: d(13, "10:00") },
      { title: "Lunch", start: d(13, "13:00"), end: d(13, "14:00") },
    ],
  },
  {
    id: "M2",
    category: "Multi-event",
    text: "On Wednesday I have a supervisor meeting from 11 to 11:30 AM and a project meeting from 3 to 4 PM.",
    gold: [
      {
        title: "Supervisor meeting",
        start: d(14, "11:00"),
        end: d(14, "11:30"),
      },
      { title: "Project meeting", start: d(14, "15:00"), end: d(14, "16:00") },
    ],
  },
  {
    id: "M3",
    category: "Multi-event",
    text: "On Friday: study group from 5 to 6 PM, then dinner with friends from 8 to 10 PM.",
    gold: [
      { title: "Study group", start: d(16, "17:00"), end: d(16, "18:00") },
      {
        title: "Dinner with friends",
        start: d(16, "20:00"),
        end: d(16, "22:00"),
      },
    ],
  },
  {
    id: "M4",
    category: "Multi-event",
    text: "Haircut on Saturday from 4 to 5 PM and movie night the same day from 7 to 9:30 PM.",
    gold: [
      { title: "Haircut", start: d(17, "16:00"), end: d(17, "17:00") },
      { title: "Movie night", start: d(17, "19:00"), end: d(17, "21:30") },
    ],
  },
  {
    id: "M5",
    category: "Multi-event",
    text: "Coding practice on Monday October 19 from 2 to 3:30 PM, and OS revision on Tuesday October 20 from 5 to 7 PM.",
    gold: [
      { title: "Coding practice", start: d(19, "14:00"), end: d(19, "15:30") },
      { title: "OS revision", start: d(20, "17:00"), end: d(20, "19:00") },
    ],
  },

  // ---- Recurring ----
  {
    id: "C1",
    category: "Recurring",
    text: "Gym every Monday, Wednesday and Friday from 7 to 8 AM.",
    gold: [
      {
        title: "Gym",
        daysOfWeek: [1, 3, 5],
        startTime: "07:00",
        endTime: "08:00",
      },
    ],
  },
  {
    id: "C2",
    category: "Recurring",
    text: "Evening walk every day from 8:30 to 9 PM.",
    gold: [
      {
        title: "Evening walk",
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        startTime: "20:30",
        endTime: "21:00",
      },
    ],
  },
  {
    id: "C3",
    category: "Recurring",
    text: "AI lab every Tuesday and Thursday from 2 to 4 PM.",
    gold: [
      {
        title: "AI lab",
        daysOfWeek: [2, 4],
        startTime: "14:00",
        endTime: "16:00",
      },
    ],
  },
  {
    id: "C4",
    category: "Recurring",
    text: "Weekly team meeting every Wednesday from 3 PM to 4 PM.",
    gold: [
      {
        title: "Weekly team meeting",
        daysOfWeek: [3],
        startTime: "15:00",
        endTime: "16:00",
      },
    ],
  },
  {
    id: "C5",
    category: "Recurring",
    text: "Morning study on weekdays from 7 to 8 AM.",
    gold: [
      {
        title: "Morning study",
        daysOfWeek: [1, 2, 3, 4, 5],
        startTime: "07:00",
        endTime: "08:00",
      },
    ],
  },
];
