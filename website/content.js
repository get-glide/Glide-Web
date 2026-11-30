/* =====================================================================
   GLIDE WEBSITE - ALL THE WORDS AND PICTURES
   This is the only file you need to edit to change text or images.

   HOW TO EDIT
   - Change the text between the quotes. Keep the quotes and the commas.
   - If your text contains an apostrophe ('), that is fine: the text here
     uses "double quotes" on the outside.
   - Save the file, then refresh the page in your browser.

   HEADINGS have two parts: "heading" is white, "headingColored" is the
   part shown in colour. Leave headingColored as "" for an all-white heading.
   ===================================================================== */

window.GLIDE = {

  /* ---------------- PICTURES ----------------
     Put your image files in the "images" folder, then type the path here,
     for example:  logo: "images/logo.png"
     Leave a slot as "" to keep the built-in drawing. */
  images: {
    logo: "images/logo.png",   // small logo in the top-left pill (about 40px tall is plenty)
    heroScreenshot: "",    // replaces the drawn app window at the top of the page
    notesScreenshot: ""    // replaces the clickable notes window ("still findable" section)
  },

  /* ---------------- LINKS ---------------- */
  links: {
    github: "https://github.com/get-glide",    // shown in the top bar and the footer. "" hides it
    beta: "https://github.com/get-glide/Glide-Mac/releases/tag/v0.1.0"   // update this for new versions. "" hides the download button
  },

  /* ---------------- TOP BAR ---------------- */
  header: {
    name: "GLIDE",
    button: "Try it"
  },

  /* ---------------- HERO (the first thing people see) ---------------- */
  hero: {
    badge: "Mac beta on GitHub. Version 1 coming soon",   // the small label above the headline. Use "" to hide it
    heading: "Breeze through",
    headingColored: "your day.",
    text: "Class notes and to-dos in one simple app.",
    button: "Try the demo",
    download: "Download the beta",   // the link beside the main button (address in links > beta)
    smallPrint: "Free. No account needed. The Mac beta requires macOS 26.0 or later.",
    nowLabel: "right now"     // followed automatically by today's date and time
  },

  /* ---------------- HOW TO WRITE A NOTE ----------------
     Notes below are written the same way you write them in Glide,
     one line at a time:

       "# Title"            the note's big title (first line)
       "## Heading"         a section heading
       "Any sentence."      a normal paragraph. Put `backticks` around code.
       "[ ] task"           an open task        "[x] task" = finished
       "[ ] 7:00pm task"    a task with a time (it shows on the timeline)

     Extras you can add to the end of a task:
       !fri    when it is due          >robotics   which note it goes to
       @weekly it repeats              ~2h         how long it takes   */

  /* The example app window beside the hero text: a real note, not just tasks. */
  heroWindow: {
    folders: ["School", "AP CSA"],              // the breadcrumb above the note
    edited: "edited 2m ago",
    note: [
      "# AP CSA, Unit 4",
      "Iteration over ArrayLists. Quiz covers 4.1 through 4.4.",
      "## Loops",
      "An enhanced for loop cannot remove items while iterating. Use an index loop that counts down, or an `Iterator` with `remove()`.",
      "## This week",
      "[x] Read 4.2 notes !wed",
      "[ ] 7:00pm Push build log !today >robotics",
      "[ ] 10:00am Practice problems !sun @weekly",
      "[ ] 11:59pm Finish ArrayList lab !sun",
      "[ ] 7:00pm Quiz review !mon"
    ],
    // The sidebar. Each group is a day; each item is one task card.
    //   done: true    = finished (faded, struck through)
    //   upNext: true  = the green "UP NEXT" card
    //   { nowLine: "6:05" } = the red line showing the current time
    timeline: [
      { day: "Today", count: "2 left", items: [
        { time: "2p", task: "Lab notebook check", note: "School", done: true },
        { nowLine: "6:05" },
        { time: "7p", task: "Push build log", note: "Robotics via AP CSA", upNext: true },
        { time: "8p", task: "Read Gatsby ch. 6", note: "School" }
      ] },
      { day: "Tomorrow", count: "2 tasks", items: [
        { time: "10a", task: "Practice problems", note: "School @weekly" },
        { time: "11:59p", task: "Finish ArrayList lab", note: "School" }
      ] }
    ],
    someday: 3                                   // tasks with no date: "SOMEDAY · 3"
  },

  /* ---------------- DEMO (the box people can type in) ---------------- */
  demo: {
    heading: "Just",
    headingColored: "write.",
    text: "Start a line with [] for a task. Add a time and it lands on your timeline.",
    hint: "Type your own, or try one:",
    examples: [                                   // the clickable example lines
      "[] 2:00pm chem lab report !tue",
      "midterm covers ch. 1-6, bring a calculator",
      "## Questions for office hours"
    ],
    startingLines: [                              // already in the window when the page loads
      "# Chem",
      "Titration lab is graded on the write-up, not the result.",
      "[ ] 4:00pm calc problem set ~1h"
    ],
    placeholder: "Start writing, or type [ ] to add a task",
    tryText: "Try: [] 3:00pm study group ~1h !thu"
  },

  /* ---------------- NOTES (the window you can click around in) ---------------- */
  notes: {
    heading: "Your classes,",
    headingColored: "in one place.",
    text: "One note per class. Search them all at once.",
    hint: "Open a note, or search for “loop”.",
    searchPlaceholder: "Search every note",
    noteMeta: "edited 2m ago",                   // the small grey line under an opened note's title
    timeline: [
      { day: "Today", count: "2 left", items: [
        { time: "2p", task: "Lab notebook check", note: "School", done: true },
        { time: "7p", task: "Push build log", note: "Robotics", upNext: true },
        { time: "8p", task: "Read Gatsby ch. 6", note: "School" }
      ] }
    ],
    someday: 3,
    list: [                                       // each note: a name and its lines
      { name: "AP CSA, Unit 4", lines: [
        "# AP CSA, Unit 4",
        "Iteration over ArrayLists. Quiz covers 4.1 through 4.4.",
        "## Loops",
        "An enhanced for loop cannot remove items while iterating. Use an index loop that counts down, or an `Iterator` with `remove()`.",
        "Off-by-one errors usually come from using <= with size(). Use < size() when indexing.",
        "## This week",
        "[x] Read 4.2 notes !wed",
        "[ ] 7:00pm Push build log !today >robotics",
        "[ ] 10:00am Practice problems !sun @weekly"
      ] },
      { name: "Electricity", lines: [
        "# Electricity",
        "Current is the same everywhere in a series circuit. Voltage splits.",
        "## Formulas",
        "Ohm's law is `V = I * R`. Power is `P = I * V`.",
        "## To do",
        "[ ] Circuit lab write-up !thu",
        "[ ] Redo problem 12, I mixed up series and parallel"
      ] },
      { name: "Build log", lines: [
        "# Build log",
        "Robotics. One entry per session so we can see what changed.",
        "## Oct 3",
        "Swapped the left drive motor. Chain was skipping under load, tension is fixed now.",
        "[x] Order spare chain links",
        "[ ] 7:00pm Push build log !today"
      ] },
      { name: "Gatsby essay", lines: [
        "# Gatsby essay",
        "Thesis idea: the green light stops meaning Daisy and starts meaning the past itself.",
        "## Quotes to use",
        "Chapter 5, the clock on the mantel. Chapter 9, the last page.",
        "[ ] 8:00pm Read Gatsby ch. 6 !today",
        "[ ] Outline three body paragraphs !fri"
      ] }
    ]
  },

  /* ---------------- MINI WINDOW (the quick little window) ----------------
     Three small windows side by side. The timeline and the note reuse the
     hero window's content above; the month is drawn from today's date. */
  mini: {
    heading: "Open it",
    headingColored: "in a click.",
    text: "A small window for a quick look at today, a note, or the month. Check it and get back to work.",
    labels: ["Timeline", "Notes", "Month"],         // the captions above the three windows
    addPlaceholder: "Add a task, like lab report fri 3pm",
    noteFooter: "4 open"
  },

  /* ---------------- FEATURES (the ticked list) ---------------- */
  features: {
    heading: "Built for students,",
    headingColored: "by students.",
    text: "All of this works today.",
    // Finished, user-facing features, in three groups. Each group is one row:
    // title and summary on the left, its features on the right.
    // color: "blue", "amber" or "green" (the dot and the ticks in that row)
    groups: [
      { title: "Writing", color: "blue", items: [
        { name: "Notes and tasks, together.", text: "To-dos live right inside your notes." },
        { name: "Read as you type.",       text: "No forms. Just type." },
        { name: "A note for every class.", text: "Not one endless list." },
        { name: "Preview any line.",       text: "See it formatted in one click." },
        { name: "Count your words.",       text: "A live word count for essays." }
      ] },
      { title: "Tasks and time", color: "amber", items: [
        { name: "See your day.",           text: "Add a time and it's on your timeline." },
        { name: "Check things off.",       text: "Click to finish. Click again to undo." },
        { name: "Roll over automatically.", text: "Unfinished tasks move to tomorrow." },
        { name: "Repeat on schedule.",     text: "@daily and @weekly tasks come back." },
        { name: "Filter your tasks.",      text: "Just today's, or just one note's." }
      ] },
      { title: "Finding your way", color: "green", items: [
        { name: "Search instantly.",       text: "Every line of every note." },
        { name: "Jump between notes.",     text: "And land back where you were." },
        { name: "Tasks beside your notes.", text: "Always in the sidebar." },
        { name: "A quick mini window.",    text: "Today, a note, or the month, one click away." }
      ] }
    ]
  },

  /* ---------------- HOW IT WORKS (numbered steps) ---------------- */
  steps: {
    heading: "Three steps.",
    headingColored: "No setup.",
    list: [
      { title: "Your notes stay notes.", text: "Write like you would in a notebook." },
      { title: "Your tasks get a time.", text: "Start with [], then add 7:00pm or !fri." },
      { title: "Your day stays clear.",  text: "See what's next. The rest rolls over." }
    ]
  },

  /* ---------------- COMING SOON (the unticked lists) ---------------- */
  comingSoon: {
    heading: "Coming",
    headingColored: "soon.",
    text: "What we're building next.",
    groups: [
      { title: "Planning", items: [
        "Calendar and time blocking",
        "Templates for your school week",
        "Planning around dead week and breaks",
        "Shared notes for group projects"
      ] },
      // "note" is an optional small line shown under a group's list
      { title: "AI, if you want it", note: "Don't want AI? Switch it off once and it's hidden for good.", items: [
        "Type dates in plain English",
        "Tidy up a messy brain dump",
        "A homework planner",
        "Lecture dictation and summaries",
        "Pick your AI provider"
      ] },
      { title: "Everywhere you are", items: [
        "iCloud and Google Drive sync",
        "iPhone app",
        "Quick add from anywhere"
      ] }
    ]
  },

  /* ---------------- ENDING (the sign-off over the sky) ---------------- */
  ending: {
    heading: "Ready when",
    headingColored: "you are.",
    text: "Free, with no account to make.",
    button: "Try the demo"
  },

  /* ---------------- ABOUT PAGE (about.html) ---------------- */
  about: {
    heading: "Made by students,",
    headingColored: "for students.",
    text: "We wanted one app that is simple to use, packed with features, and completely free.",
    highlights: ["Simple to use", "Lots of features", "Completely free"],   // the pills under the intro

    storyHeading: "Why we built",
    storyHeadingColored: "Glide.",
    story: [                                      // one entry per paragraph
      "We wanted a simple, easy-to-use app that still comes with lots of features. And we wanted it to be completely free.",
      "The goal is to help you be more productive: spend less time organizing and more time getting your work done."
    ],

    valuesHeading: "What we set out",
    valuesHeadingColored: "to make.",
    // icon: plane, check, cal, book, search... or use "big" for large text instead.
    // color: "blue", "amber", "green" or "coral"
    values: [
      { name: "A simple UI",        text: "Clean and easy to use. Open it and start typing, with no setup.", icon: "plane", color: "blue" },
      { name: "Lots of features",   text: "Notes, tasks, a timeline, search and a mini window, together in one app.", icon: "check", color: "green" },
      { name: "Completely free",    text: "No paywalls, and no account to make.", big: "$0", color: "amber" },
      { name: "More productive",    text: "See what's due and what's next, so you can get to work.", icon: "cal", color: "coral" }
    ],

    teamHeading: "The team",
    // Add one line per person. "photo" is optional: put the picture in the
    // images folder and type its path, e.g. "images/aarnav.jpg".
    // The team section stays hidden until at least one person is listed.
    team: [
      // { name: "Your name", role: "What you work on", photo: "" },
    ],

    endHeading: "Want to",
    endHeadingColored: "follow along?",
    endText: "See what we're working on, or try Glide right here.",
    endButton: "Try the demo",
    endGithub: "GitHub"
  },

  /* ---------------- FOOTER ---------------- */
  footer: {
    text: "© 2026 Glide. Released under the MIT License."
  }
};
