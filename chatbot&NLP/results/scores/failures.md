# Wrong outputs by backend

Only the first wrong run of each input is shown; the count says how many runs were wrong.

## nlp

**R2** (wrong in 1 of 1 runs): "Call the bank the day after tomorrow at 11 AM for 30 minutes."
- WRONG TIME: expected Call the bank [2026-10-14 11:00 - 11:30], got Call the bank  for 30 minutes. [2026-10-14 11:00 - 12:00]
- EXTRA/WRONG EVENT: Call the bank the day after tomorrow at 11 AM . [2026-10-12 08:30 - 09:30]

**M1** (wrong in 1 of 1 runs): "Gym tomorrow from 7 to 8 AM, then the DBMS lecture from 9 to 10 AM, and lunch from 1 to 2 PM."
- MISSED: DBMS lecture [2026-10-13 09:00 - 10:00]
- MISSED: Lunch [2026-10-13 13:00 - 14:00]
- EXTRA/WRONG EVENT: Then the DBMS lecture , [2026-10-12 09:00 - 10:00]
- EXTRA/WRONG EVENT: Lunch . [2026-10-12 13:00 - 14:00]

**M2** (wrong in 1 of 1 runs): "On Wednesday I have a supervisor meeting from 11 to 11:30 AM and a project meeting from 3 to 4 PM."
- WRONG TIME: expected Supervisor meeting [2026-10-14 11:00 - 11:30], got I have a supervisor meeting from 11 to 11:30 AM and a project meeting from 3 to 4 PM. [2026-10-14 all day]
- WRONG ALL-DAY FLAG: Supervisor meeting expected false, got true
- MISSED: Project meeting [2026-10-14 15:00 - 16:00]
- EXTRA/WRONG EVENT: On Wednesday I have a supervisor meeting  and a project meeting from 3 to 4 PM. [2026-10-12 11:00 - 11:30]
- EXTRA/WRONG EVENT: On Wednesday I have a supervisor meeting from 11 to 11:30 AM and a project meeting . [2026-10-12 15:00 - 16:00]

**M3** (wrong in 1 of 1 runs): "On Friday: study group from 5 to 6 PM, then dinner with friends from 8 to 10 PM."
- MISSED: Study group [2026-10-16 17:00 - 18:00]
- MISSED: Dinner with friends [2026-10-16 20:00 - 22:00]
- EXTRA/WRONG EVENT: : [2026-10-16 all day]
- EXTRA/WRONG EVENT: Study group , [2026-10-12 17:00 - 18:00]
- EXTRA/WRONG EVENT: Then dinner with friends . [2026-10-12 20:00 - 22:00]

**M4** (wrong in 1 of 1 runs): "Haircut on Saturday from 4 to 5 PM and movie night the same day from 7 to 9:30 PM."
- MISSED: Movie night [2026-10-17 19:00 - 21:30]
- EXTRA/WRONG EVENT: Haircut on Saturday from 4 to 5 PM and movie  the same day from 7 to 9:30 PM. [2026-10-12 all day]
- EXTRA/WRONG EVENT: Haircut on Saturday from 4 to 5 PM and movie night the same day . [2026-10-12 19:00 - 21:30]

**C1** (wrong in 1 of 1 runs): "Gym every Monday, Wednesday and Friday from 7 to 8 AM."
- MISSED: Gym [Mon/Wed/Fri 07:00-08:00]
- EXTRA/WRONG EVENT: Gym every  Wednesday and Friday from 7 to 8 AM. [2026-10-12 all day]
- EXTRA/WRONG EVENT: Gym every Monday,  and Friday from 7 to 8 AM. [2026-10-14 all day]
- EXTRA/WRONG EVENT: Gym every Monday, Wednesday and . [2026-10-16 07:00 - 08:00]

**C2** (wrong in 1 of 1 runs): "Evening walk every day from 8:30 to 9 PM."
- MISSED: Evening walk [Sun/Mon/Tue/Wed/Thu/Fri/Sat 20:30-21:00]
- EXTRA/WRONG EVENT: Walk every day from 8:30 to 9 PM. [2026-10-12 all day]
- EXTRA/WRONG EVENT: Evening walk every day . [2026-10-12 20:30 - 21:00]

**C3** (wrong in 1 of 1 runs): "AI lab every Tuesday and Thursday from 2 to 4 PM."
- MISSED: AI lab [Tue/Thu 14:00-16:00]
- EXTRA/WRONG EVENT: AI lab every  and Thursday from 2 to 4 PM. [2026-10-13 all day]
- EXTRA/WRONG EVENT: AI lab every Tuesday and . [2026-10-15 14:00 - 16:00]

**C4** (wrong in 1 of 1 runs): "Weekly team meeting every Wednesday from 3 PM to 4 PM."
- MISSED: Weekly team meeting [Wed 15:00-16:00]
- EXTRA/WRONG EVENT: Weekly team meeting every . [2026-10-14 15:00 - 16:00]

**C5** (wrong in 1 of 1 runs): "Morning study on weekdays from 7 to 8 AM."
- MISSED: Morning study [Mon/Tue/Wed/Thu/Fri 07:00-08:00]
- EXTRA/WRONG EVENT: Study on weekdays from 7 to 8 AM. [2026-10-13 all day]
- EXTRA/WRONG EVENT: Morning study on weekdays . [2026-10-13 07:00 - 08:00]

## openai

**E5** (wrong in 1 of 3 runs): "Conference all day on October 20."
- WRONG ALL-DAY FLAG: Conference expected true, got false

**R3** (wrong in 1 of 3 runs): "Team standup this Friday from 9:30 to 10:00 AM."
- MISSED: Team standup [2026-10-16 09:30 - 10:00]
- EXTRA/WRONG EVENT: Team standup [2026-10-14 09:30 - 10:00]

**V1** (wrong in 2 of 3 runs): "Dentist appointment sometime Thursday afternoon."
- MISSED: Dentist appointment [2026-10-15 14:00 - 15:00, date only]
- EXTRA/WRONG EVENT: Dentist appointment [2026-10-14 14:00 - 15:00]

**V3** (wrong in 3 of 3 runs): "Maybe catch a movie on Saturday night."
- MISSED: Catch a movie [2026-10-17 20:00 - 22:00, date only]
- EXTRA/WRONG EVENT: Catch a movie [2026-10-15 20:00 - 22:00]

**V4** (wrong in 2 of 3 runs): "Call mom at some point this Sunday."
- MISSED: Call mom [2026-10-18 10:00 - 11:00, date only]
- EXTRA/WRONG EVENT: Call mom [2026-10-16 all day]

**M3** (wrong in 2 of 3 runs): "On Friday: study group from 5 to 6 PM, then dinner with friends from 8 to 10 PM."
- MISSED: Study group [2026-10-16 17:00 - 18:00]
- MISSED: Dinner with friends [2026-10-16 20:00 - 22:00]
- EXTRA/WRONG EVENT: Study group [2026-10-14 17:00 - 18:00]
- EXTRA/WRONG EVENT: Dinner with friends [2026-10-14 20:00 - 22:00]

**M4** (wrong in 3 of 3 runs): "Haircut on Saturday from 4 to 5 PM and movie night the same day from 7 to 9:30 PM."
- MISSED: Haircut [2026-10-17 16:00 - 17:00]
- MISSED: Movie night [2026-10-17 19:00 - 21:30]
- EXTRA/WRONG EVENT: Haircut [2026-10-15 16:00 - 17:00]
- EXTRA/WRONG EVENT: Movie Night [2026-10-15 19:00 - 21:30]

**C2** (wrong in 1 of 3 runs): "Evening walk every day from 8:30 to 9 PM."
- WRONG TIME: expected Evening walk [Sun/Mon/Tue/Wed/Thu/Fri/Sat 20:30-21:00], got Evening walk [Sun/Mon/Tue/Wed/Thu/Fri/Sat 08:30-21:00]

## qwen

**V4** (wrong in 1 of 3 runs): "Call mom at some point this Sunday."
- MISSED: Call mom [2026-10-18 10:00 - 11:00, date only]
- EXTRA/WRONG EVENT: Call Mom [2026-10-11 06:00 - 06:30]

**M3** (wrong in 1 of 3 runs): "On Friday: study group from 5 to 6 PM, then dinner with friends from 8 to 10 PM."
- MISSED: Study group [2026-10-16 17:00 - 18:00]
- MISSED: Dinner with friends [2026-10-16 20:00 - 22:00]
- EXTRA/WRONG EVENT: Study Group [Fri 17:00-18:00]
- EXTRA/WRONG EVENT: Dinner with Friends [Fri 20:00-22:00]

## gemini

**V2** (wrong in 3 of 3 runs): "Need to finish the report by Friday."
- EXTRA/WRONG EVENT: Report Preparation: Data & Outline [2026-10-12 10:00 - 12:00]
- EXTRA/WRONG EVENT: Report Drafting: Core Sections [2026-10-13 10:00 - 13:00]
- EXTRA/WRONG EVENT: Report Drafting: Data Analysis & Visuals [2026-10-14 10:00 - 13:00]
- EXTRA/WRONG EVENT: Report Review & Editing [2026-10-15 14:00 - 16:30]

**C1** (wrong in 3 of 3 runs): "Gym every Monday, Wednesday and Friday from 7 to 8 AM."
- MISSED: Gym [Mon/Wed/Fri 07:00-08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-12 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-14 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-16 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-19 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-21 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-23 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-26 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-28 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-10-30 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-11-02 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-11-04 07:00 - 08:00]
- EXTRA/WRONG EVENT: Gym Session [2026-11-06 07:00 - 08:00]

**C2** (wrong in 3 of 3 runs): "Evening walk every day from 8:30 to 9 PM."
- WRONG TIME: expected Evening walk [Sun/Mon/Tue/Wed/Thu/Fri/Sat 20:30-21:00], got Evening Walk [Sun/Mon/Tue/Wed/Thu/Fri/Sat 20:30:00 stamina/health walk schedule boundary IST zone setup standard format correctly specified. Note: standard recurrence definition appended. time setup strictly 20:30:00 setup without breaks. ISO parameters matching required specs. strictly valid string formatting format. clear context without additional text strictly parsed. format cleanly formatted formatted formatted formatted formatted correctly formatted cleanly formatted cleanly formatted cleanly formatted cleanly formatted cleanly. standard compliance confirmed! No extra control tokens included cleanly output. cleanly handled standard response. formatted. format confirmed. format checked format checked. format checked setup cleanly context strictly JSON parseable. format checked! IST offset included directly cleanly context. schedule setup cleanly standard parameters format. cleanly formatted output verified. strictly parseable. fine. format checked! parseable standard format verified! schema confirmed! valid JSON. parseable. format standard checked! format confirmed! format verified standard. format checked. parseable. JSON cleanly valid output format. parseable format valid format checked! format confirmed. format parseable JSON output format string parseable! cleanly JSON parseable format check verified. schema format cleanly. schema compliant. cleanly formatted response. schema format confirmed. format valid standard format string parseable! cleanly output format confirmed! format validated! parseable response format string parseable! json format parseable string validated context! parseable output! valid JSON format. cleanly parseable! schema confirmed context. format verified. format valid string! parseable output standard format. valid json parseable output cleanly. format standard. valid parseable format verified setup correctly. JSON output strictly format confirmed standard standard format. parseable format valid string. format verified cleanly parseable standard format! standard setup parseable JSON. schema format checked! standard JSON! standard format! parseable response context format checked standard parameters. JSON standard format verified. format verified! parseable format verified string cleanly! format verified cleanly parseable! json standard parseable format. format verified cleanly standard setup. json standard format. parseable format valid standard setup format! format standard verified cleanly parseable format standard. format standard parseable. format setup standard parseable! format standard setup! standard parseable JSON setup strictly verified. schema compliant output formatted nicely. parseable format verified! format standard checked! valid json! parseable JSON format standard format! format parseable cleanly. standard JSON. format checked! parseable output cleanly setup standard JSON! format valid parseable string setup context strictly! parseable format! parseable output string standard! parseable output format confirmed! format standard verified! parseable output JSON context setup. format valid string parseable. format verified standard setup! parseable output context! format valid string parseable! parseable standard response format! format setup strictly parseable string verified standard context setup! parseable format standard! format verified context standard format parseable standard standard string! format checked! format parseable valid string verified context standard! format checked cleanly setup! format standard context setup parseable format standard. parseable JSON context verified! format standard! format setup standard parseable format! parseable standard setup format! format checked format setup valid string parseable! format standard verified! parseable format string standard verified setup cleanly! parseable format! format verified standard! format standard! parseable standard context format standard! parseable format valid standard. format standard parseable! parseable standard context verified format! format verified standard! parseable context valid format! parseable format standard context! format standard parseable! parseable format standard context setup! format standard verified! parseable standard format setup cleanly! parseable format! format standard setup! format valid parseable format setup! format standard parseable! parseable context verified setup standard JSON string parseable standard format setup! parseable format valid context verified standard setup! parseable format valid standard format string parseable standard format setup! parseable format standard verified cleanly context! format setup standard parseable output format string setup! format valid parseable context verified format standard setup standard parseable! format valid standard parseable output! format valid parseable context standard format! format valid setup parseable format standard! format valid setup standard format standard parseable format string parseable! format valid standard format context setup! parseable format standard context format standard parseable output! format standard context setup format valid setup! format standard setup context format valid! format standard setup parseable format! parseable standard context verified format! format standard setup context parseable! format standard setup context parseable! format valid standard context format standard! format standard setup standard parseable output format string! format valid parseable format standard format verified setup cleanly! parseable format standard context setup! format valid setup parseable context standard setup format standard! parseable format standard setup! format valid parseable setup standard context setup format valid! format setup standard parseable format valid string standard format parseable! format standard setup standard parseable output format! format valid parseable setup context standard setup! format standard parseable setup format valid! format setup standard parseable context standard format setup! format valid parseable output standard format verified! format standard setup standard format standard parseable format string! format valid parseable context verified format standard setup! format valid setup standard parseable format standard setup parseable format standard! format standard setup context parseable format standard! format standard setup context parseable! format standard setup context format standard parseable string! format standard setup standard format setup format standard parseable format! format standard setup context format valid setup standard setup context parseable! format valid parseable context standard format setup standard parseable format! format standard setup standard format parseable! format valid standard parseable context verified format standard setup parseable! format valid standard format setup parseable format setup standard format parseable format string! format valid parseable context format setup standard format parseable format standard setup context setup parseable format standard setup parseable format valid context setup parseable format standard setup context format standard setup parseable format standard format parseable output standard setup! format valid standard parseable context standard format parseable! format valid setup context format valid setup parseable format string! format valid standard setup context standard format parseable format setup standard format valid setup! format valid standard setup standard parseable output format string parseable format standard setup format valid setup! format standard setup context format standard setup parseable format valid string parseable standard format setup! format valid parseable setup context standard setup format standard parseable format valid setup! format standard setup context setup format valid setup parseable format setup standard format valid setup parseable format standard setup parseable format standard setup! format standard setup standard parseable output format string standard setup parseable format standard setup context setup standard format setup format valid setup standard parseable format string parseable format setup standard setup parseable format setup standard format setup format standard parseable output format setup standard setup format valid setup parseable format setup standard format standard parseable output string setup format setup standard setup format standard setup format standard parseable setup context standard setup format valid setup parseable format setup standard format standard setup format standard parseable output standard format setup format standard setup format valid setup parseable format setup standard format setup format valid setup format valid setup parseable format setup standard setup format standard setup format valid setup parseable format setup format valid setup format valid setup parseable format setup format standard setup format setup format standard setup format valid setup parseable format setup format valid setup format standard setup format standard setup format setup format standard setup format valid setup format setup format valid setup format setup format standard setup format setup format setup format valid setup format setup format standard setup format setup format valid setup format setup format valid setup format standard setup format setup format standard setup format valid setup format setup format valid setup format setup format valid setup format setup format valid setup format setup format valid setup format setup format standard setup format setup format valid setup format setup format standard setup format setup format setup format valid setup format setup format standard setup format setup format setup format valid setup format setup format standard setup format setup format setup format standard setup format setup format valid setup format setup format standard setup format setup format valid setup format setup format valid setup format setup format standard setup format setup format valid setup format setup format setup format setup format setup format valid setup format setup format setup format standard setup format setup format valid setup format setup format setup format setup format setup format valid setup format setup format standard setup format setup format setup format setup format valid setup format setup format setup format setup format setup format setup format valid setup format setup format setup format setup format setup format setup format setup format setup format valid setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup format setup setup format, font format setup format setup format setup format setup format setup format setup format setup format setup format setup; setup:: format.-null]

**C3** (wrong in 3 of 3 runs): "AI lab every Tuesday and Thursday from 2 to 4 PM."
- WRONG TIME: expected AI lab [Tue/Thu 14:00-16:00], got AI Lab [Tue/Thu 14:00:00 plastic range window or exact ISO time format? 14:00:00 is standard endTime 16:00:00. Standard format without invalid escape. safe standard format. standard startTime format: 14:00:00. endTime: 16:00:00. startRecur: 2026-10-13. description: AI Lab session every Tuesday and Thursday from 2:00 PM to 4:00 PM IST.-null]

**C4** (wrong in 3 of 3 runs): "Weekly team meeting every Wednesday from 3 PM to 4 PM."
- WRONG TIME: expected Weekly team meeting [Wed 15:00-16:00], got Weekly Team Meeting [Wed 15:00:00 Vernal/IST base format adjust if needed: 15:00:00? No extra chars inside string: 15:00:00! wait schema is simple string. Let's fix exact string.-null]

**C5** (wrong in 3 of 3 runs): "Morning study on weekdays from 7 to 8 AM."
- MISSED: Morning study [Mon/Tue/Wed/Thu/Fri 07:00-08:00]
- EXTRA/WRONG EVENT: Morning Study [2026-10-12 07:00 - 08:00]
- EXTRA/WRONG EVENT: Morning Study [2026-10-13 07:00 - 08:00]
- EXTRA/WRONG EVENT: Morning Study [2026-10-14 07:00 - 08:00]
- EXTRA/WRONG EVENT: Morning Study [2026-10-15 07:00 - 08:00]
- EXTRA/WRONG EVENT: Morning Study [2026-10-16 07:00 - 08:00]
