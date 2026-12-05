# Academies

Websites for Krishna's academies and YouTube channels, served free with GitHub Pages.

- `index.html`, `agastya/`, `vishwamitra/`, `garuda/`: the original three academy sites and their home page.
- `courses.html`: list of the course sites below.
- `engineering/`, `agastya-patashala/`, `tolkappiyar/`, `gautama/`, `vyasa/`, `kubera/`, `brihaspati/`, `film-school/`, `digital-krishna/`: course sites. Each is a tiny `index.html` plus a generated `data.js`.
- `core/`: the course player shared by every course site (video, then practice, then previous-year questions, then the next lesson, with a progress bar).
- `tools/build_sites.py`: the one place to edit site names, courses and lessons. Run `python3 tools/build_sites.py` after editing.

Progress is saved on the student's device. To turn on Google sign-in, paste a Firebase web config into `core/config.js`.
