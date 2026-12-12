# Roman World History Timeline

**Live page:** [Roman History Timeline on Winchester Rogue Traders](https://www.winchesterrtt.com/roman-history-timeline). More Roman research tools: [People of the Roman World](https://www.winchesterrtt.com/roman-names), [Roman Military Units and Postings](https://www.winchesterrtt.com/roman-military-units), [Roman Gods and Cults](https://www.winchesterrtt.com/roman-gods), [Roman Offices, Ranks and Priesthoods](https://www.winchesterrtt.com/roman-offices) and the [Winchester Rogue Traders home page](https://www.winchesterrtt.com/).

A searchable, month-by-month timeline of the Roman world from the founding of Rome (753 BC) to AD 650. It covers
rulers and consuls, wars and disasters, games, famous people, laws and the constitution, buildings, religion,
eclipses, comets and planets, and more. It was compiled by Mark Vickery in December 2026.

## What is in it

- **About 10,000 events** in 27 kinds (Conflict, Disaster, Serendipitous, Games, Ruler, Consuls, Person, Constitution, Sky, Governor and
  others), plus "continuing" lines for long events such as wars and climate periods.
- **The army and first contacts:** army reforms, the first use of weapons and armour, and the first recorded
  meetings with other peoples (search "Reform", "Arms and armour" or "First contact").
- **The consuls of each year:** ancient writers dated a year by its consuls, so each year heading and each event's
  details name that year's consuls (509 BC to AD 541).
- **The tribunician power of each emperor:** inscriptions and coins are dated by the number of times an emperor had held it (TRIB POT XIII), so each year heading and each event's
  details give the number each emperor had reached that year (23 BC to AD 305). Up to Domitian the number changed part-way through the year, so two are shown (Vespasian V–VI).
- **Every month** from 753 BC to AD 650 can be shown, with the dates of its full and new moons.
- **Every event says how its date is known.** It may be stated in an ancient source, taken from a catalogue,
  calculated from the Moon or planets, traditional, or approximate. Each event also has a confidence level.

## How to use it

- **Search:** type any words (a name, place, kind of event or ancient author). Every word must match, and accents
  are ignored.
- **Kind of event:** choose one kind, for example Conflict, Ruler, Sky or Games.
- **From and To:** give years like "753 BC", "AD 79", "79" or "-216".
- **Confidence:** show only High, Medium or Low events.
- **Show "continuing" lines:** adds a line in each later year of a long event.
- **Show every month:** fills in the empty months, with their full and new moons. It works when From and To are set
  and no more than 25 years apart.
- **Details:** click any row for its notes, how the date is known, the moon that month, the place (with a map
  link), the ruler at Rome, the sources and the confidence.
- **Links:** searches can be linked, for example `?q=hannibal`, `?from=44 BC&to=43 BC` or `?kind=Sky`.

## Limits

- **Dates:** many are approximate, traditional (especially before about 300 BC) or reconstructed.
- **The Roman calendar:** before 45 BC it often drifted from the seasons, so Roman months in early years are only a
  guide. Calculated dates (eclipses, moons and planets) use the Julian calendar.
- **Coverage:** the timeline is a compilation. It is not a complete record of everything that happened.

## Sources and credits

- **Ancient sources:** the ancient historians and the other works named in each event.
- **Disasters:** NOAA National Centers for Environmental Information, and the Smithsonian Global Volcanism Program.
- **Eclipses:** NASA's Five Millennium Catalogs of Solar and Lunar Eclipses (Espenak and Meeus).
- **Planets, moon phases and calculated dates:** Astronomy Engine (Don Cross, MIT licence).
- **Emperors' dates:** Wikidata (CC0).
- **Olympic victors:** Eusebius, *Chronicle*, translated by Robert Bedrosian.
- **Roman military postings:** Roman Inscriptions of Britain (CC BY 4.0), and the LIST dataset (Kaše, Heřmánková
  and Sobotková, CC BY 4.0).
- **Consuls and dictators:** based on Wikipedia contributors, "List of Roman consuls" and "List of Roman dictators"
  (CC BY-SA 4.0).

© 2026 Mark Vickery. This timeline is licensed under CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/).

## Files

- `index.html`: the page.
- `app.js`: the search, filters and display.
- `data/timeline.json`: the data. It is made from `History_Timeline.txt` by `scripts\build_web.py`.
- `.nojekyll`: tells GitHub Pages to serve the files as they are.
- `README.md`, `readme.txt`: this description.
