#!/usr/bin/env python3
"""Regenerates every course site's index.html and data.js from the tables below.
Run from the repo root: python3 tools/build_sites.py
Lessons are added in LESSONS: {(site, group, course): [lesson, ...]}."""
import json, os, html

YT = "https://www.youtube.com/@"
def gate(*s): return list(s) + ["General Aptitude"]

ENG = [
 ("Computer Science", "PaniniCS", gate("Data Structures","Algorithms","Operating Systems","DBMS","Computer Networks","Theory of Computation","Compiler Design","Digital Logic","Computer Organization and Architecture","Discrete Mathematics","Engineering Mathematics")),
 ("Data Science and Artificial Intelligence", "PingalaDataScience", gate("Probability and Statistics","Linear Algebra","Calculus and Optimization","Programming, Data Structures and Algorithms","Database Management and Warehousing","Machine Learning","Artificial Intelligence")),
 ("Electronics and Communication", "KanadaECE", gate("Networks","Signals and Systems","Electronic Devices","Analog Circuits","Digital Circuits","Control Systems","Communications","Electromagnetics","Engineering Mathematics")),
 ("Electrical", "DadhichiElectrical", gate("Electric Circuits","Electromagnetic Fields","Signals and Systems","Electrical Machines","Power Systems","Control Systems","Electrical Measurements","Analog and Digital Electronics","Power Electronics","Engineering Mathematics")),
 ("Instrumentation", "BrahmaguptaInstrumentation", gate("Electricity and Magnetism","Electrical Circuits and Machines","Signals and Systems","Control Systems","Analog Electronics","Digital Electronics","Measurements","Sensors and Industrial Instrumentation","Communication and Optical Instrumentation","Engineering Mathematics")),
 ("Biomedical", "SushrutaBiomedical", gate("Electrical Circuits","Signals and Systems","Analog and Digital Electronics","Measurements and Control Systems","Sensors and Bioinstrumentation","Human Anatomy and Physiology","Medical Imaging Systems","Biomechanics","Biomaterials","Engineering Mathematics")),
 ("Mechanical", "TvashtaMechanical", gate("Engineering Mechanics","Strength of Materials","Theory of Machines","Vibrations","Machine Design","Fluid Mechanics","Heat Transfer","Thermodynamics","Manufacturing Engineering","Industrial Engineering","Engineering Mathematics")),
 ("Production and Industrial", "RibhuProduction", gate("Engineering Materials","Applied Mechanics","Theory of Machines and Design","Thermal and Fluids Engineering","Casting, Forming and Joining","Machining and Machine Tools","Metrology and Inspection","Computer Integrated Manufacturing","Quality and Reliability","Industrial Engineering","Operations Research and Operations Management","Engineering Mathematics")),
 ("Robotics", "BhojaRobotics", ["Robot Kinematics","Robot Dynamics","Sensors and Actuators","Control Systems","Motion Planning","Mechatronics","Embedded Systems and Microcontrollers","Machine Vision","Artificial Intelligence for Robotics","Industrial Automation and PLC","Engineering Mathematics"]),
 ("Aerospace", "JatayuAerospace", gate("Flight Mechanics","Space Dynamics","Aerodynamics","Aircraft Structures","Propulsion","Engineering Mathematics")),
 ("Naval Architecture and Marine", "VarunaNaval", gate("Applied Mechanics and Structures","Fluid Mechanics and Marine Hydrodynamics","Naval Architecture and Ocean Engineering","Ship Stability","Resistance and Propulsion","Ship Structures","Thermodynamics and Marine Engineering","Engineering Mathematics")),
 ("Civil", "VishwakarmaCivil", gate("Structural Engineering","Geotechnical Engineering","Water Resources Engineering","Environmental Engineering","Transportation Engineering","Geomatics","Engineering Mathematics")),
 ("Architecture and Planning", "MayasuraArchitecture", gate("Architecture, Planning and Design","Construction and Management","Environmental Planning and Design","Urban Design, Landscape and Conservation","Planning Process","Housing","Services and Infrastructure","History and Contemporary Architecture","Building Construction and Structural Systems","Building Services and Sustainability","Regional and Settlement Planning")),
 ("Geomatics", "BaudhayanaGeomatics", gate("Engineering Mathematics","Basic Geomatics","Surveying and Mapping","Remote Sensing","GNSS","GIS","Image Processing and Analysis")),
 ("Environmental Science", "VarahamihiraEnvironmental", gate("Environmental Chemistry","Environmental Microbiology","Water Resources and Environmental Hydraulics","Water and Wastewater Treatment","Air and Noise Pollution","Solid and Hazardous Waste Management","Global and Regional Environmental Issues","Environmental Management and Sustainable Development","Engineering Mathematics")),
 ("Chemical", "PrafullaChemical", gate("Process Calculations and Thermodynamics","Fluid Mechanics and Mechanical Operations","Heat Transfer","Mass Transfer","Chemical Reaction Engineering","Instrumentation and Process Control","Plant Design and Economics","Chemical Technology","Engineering Mathematics")),
 ("Metallurgy", "AgniMetallurgy", gate("Metallurgical Thermodynamics","Transport Phenomena and Rate Processes","Mineral Processing and Extractive Metallurgy","Physical Metallurgy","Mechanical Metallurgy","Manufacturing Processes","Engineering Mathematics")),
 ("Petroleum", "UttankaPetroleum", gate("Petroleum Geology and Exploration","Oil and Gas Well Drilling Technology","Reservoir Engineering","Petroleum Production Operations","Offshore Drilling and Production","Formation Evaluation","Oil and Gas Well Testing","Health, Safety and Environment","Enhanced Oil Recovery","Latest Trends in Petroleum Engineering","Engineering Mathematics")),
 ("Mining", "KautilyaMining", gate("Engineering Mechanics","Mining Geology and Mine Development","Mine Surveying","Geomechanics and Ground Control","Mining Methods and Machinery","Surface Environment, Mine Ventilation and Underground Hazards","Mineral Economics, Mine Planning and Systems Engineering","Engineering Mathematics")),
 ("Agricultural", "ParasharaAgriculture", gate("Farm Machinery","Farm Power","Soil and Water Conservation Engineering","Irrigation and Drainage Engineering","Agricultural Process Engineering","Dairy and Food Engineering","Engineering Mathematics")),
 ("Biotechnology", "CharakaBiotechnology", gate("General Biology","Genetics, Cellular and Molecular Biology","Fundamentals of Biological Engineering","Bioprocess Engineering and Process Biotechnology","Plant, Animal and Microbial Biotechnology","Recombinant DNA Technology","Engineering Mathematics")),
]

def classes(first_lang, second_lang, split_science, handle, senior=None):
    g = []
    for n in range(1, 11):
        if n <= 2: subs = [first_lang, "English", "Mathematics"] if first_lang != "English" else ["English", second_lang, "Mathematics"]
        elif n <= 5: subs = ([first_lang, "English"] if first_lang != "English" else ["English", second_lang]) + ["Mathematics", "Environmental Studies"]
        else:
            lang = [first_lang, second_lang, "English"] if first_lang != "English" else ["English", second_lang]
            sci = ["Physical Science", "Biological Science"] if (split_science and n >= 8) else ["Science"]
            subs = lang + ["Mathematics"] + sci + ["Social Studies" if split_science else "Social Science"]
        g.append(("Class %d" % n, handle, [s for s in subs if s]))
    return g + (senior or [])

MPC = ["Mathematics", "Physics", "Chemistry", "Botany", "Zoology", "English"]
SITES = [
 dict(id="engineering", name="Bharadwaja Engineering", tagline="Every engineering branch in one place. Watch a lesson, practise, solve previous-year questions, move on.", accent="#3a5bd9", groupLabel="Branches",
      groups=[(n, h, c) for n, h, c in ENG], linkLabel="YouTube channel"),
 dict(id="agastya-patashala", name="Agastya Patashala", tagline="CBSE classes 1 to 10, one lesson at a time.", accent="#0a7d5a", groupLabel="Classes",
      groups=classes("English", "Hindi", False, "AgastyaPatashala")),
 dict(id="tolkappiyar", name="Tolkappiyar", tagline="Tamil Nadu State Board, classes 1 to 12.", accent="#b4532a", groupLabel="Classes",
      groups=classes("Tamil", "", False, "TolkappiyarPatashala", [("Class %d" % n, "TolkappiyarAcademy", ["Tamil", "English", "Mathematics", "Physics", "Chemistry", "Biology"]) for n in (11, 12)])),
 dict(id="gautama", name="Gautama", tagline="Andhra Pradesh State Board, classes 1 to 10 and Intermediate.", accent="#7a4bc4", groupLabel="Classes",
      groups=classes("Telugu", "Hindi", True, "GautamaPatashala", [("Intermediate 1st Year", "GautamaAcademy", MPC), ("Intermediate 2nd Year", "GautamaAcademy", MPC)])),
 dict(id="vyasa", name="Vyasa", tagline="Telangana State Board, classes 1 to 10 and Intermediate.", accent="#c2456b", groupLabel="Classes",
      groups=classes("Telugu", "Hindi", True, "VyasaPatashala", [("Intermediate 1st Year", "VyasaAcademyTS", MPC), ("Intermediate 2nd Year", "VyasaAcademyTS", MPC)])),
 dict(id="kubera", name="Kubera Bank Exams", tagline="Bank PO and Clerk preparation, from basics to exam level.", accent="#a07a10",
      groups=[("Bank Exams", "KuberaBankExams", ["Quantitative Aptitude", "Reasoning Ability", "English Language", "General Awareness", "Banking Awareness", "Computer Knowledge"])]),
 dict(id="brihaspati", name="Brihaspati SSC & Railway", tagline="SSC and Railway exam preparation, from basics to exam level.", accent="#c05a12",
      groups=[("SSC and Railway", "BrihaspatiSSC", ["Quantitative Aptitude", "Reasoning", "English", "General Awareness", "General Science"])]),
 dict(id="film-school", name="Bharata Muni Film School", tagline="Learn the tools filmmakers use, from your first project to finished shots.", accent="#b3261e",
      groups=[("Film School", "BharataMuniFilmSchool", ["Blender", "DaVinci Resolve", "Adobe Premiere Pro", "Adobe After Effects", "Final Cut Pro", "Houdini", "Cinema 4D", "Maya", "3ds Max"])]),
 dict(id="digital-krishna", name="Digital Krishna", tagline="Digital marketing from basic to advanced, in lessons under 20 minutes.", accent="#2e7bff",
      groups=[("Digital Marketing", "", ["Digital Marketing Basics", "Websites and SEO", "Google Business Profile and Local SEO", "Social Media Marketing", "Content and Copywriting", "Google Ads and Meta Ads", "Email and WhatsApp Marketing", "Analytics", "AI and Automation Tools", "Getting Clients"])]),
]

# Lessons. video = YouTube video id ("" until the video exists).
# practice / pyq = [{q, options, answer (index), why, year (pyq only)}]. Leave pyq out when a topic has none.
LESSONS = {
 ("engineering", "Computer Science", "Data Structures"): [
  dict(title="Arrays and time complexity", video="", practice=[
   dict(q="What is the time to read the element at index i of an array?", options=["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer=0, why="An array stores elements side by side, so the address of index i is computed directly."),
   dict(q="In the worst case, how many elements move when you insert at the front of an array holding n elements?", options=["0", "1", "n/2", "n"], answer=3, why="Every existing element shifts one place to the right."),
   dict(q="Binary search on a sorted array of n elements takes at most about how many comparisons?", options=["n", "n/2", "log2 n", "n log2 n"], answer=2, why="Each comparison halves the part of the array still to be searched."),
  ]),
 ],
}

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{name}</title>
<meta name="description" content="{tagline}">
<link rel="stylesheet" href="../core/app.css">
</head>
<body>
<div id="app"></div>
<noscript><p style="padding:24px">{name}: please turn on JavaScript to use the courses.</p></noscript>
<script src="../core/config.js"></script>
<script src="data.js"></script>
<script src="../core/app.js"></script>
</body>
</html>
"""

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
used = set()
for s in SITES:
    groups = []
    for gname, handle, courses in s["groups"]:
        g = dict(name=gname, courses=[])
        if handle: g["link"] = dict(label=s.get("linkLabel", "YouTube channel"), url=YT + handle)
        for c in courses:
            k = (s["id"], gname, c); used.add(k)
            g["courses"].append(dict(title=c, lessons=LESSONS.get(k, [])))
        groups.append(g)
    data = dict(id=s["id"], name=s["name"], tagline=s["tagline"], accent=s["accent"], groupLabel=s.get("groupLabel", "Courses"), groups=groups)
    d = os.path.join(root, s["id"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "data.js"), "w").write("// Generated by tools/build_sites.py. Edit that file, not this one.\nwindow.SITE = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    open(os.path.join(d, "index.html"), "w").write(PAGE.format(name=html.escape(s["name"]), tagline=html.escape(s["tagline"])))
missing = [k for k in LESSONS if k not in used]
assert not missing, "LESSONS keys that match no course: %r" % missing

cards = "\n".join('<a class="card" href="{0}/"><b>{1}</b><small>{2}</small></a>'.format(s["id"], html.escape(s["name"]), html.escape(s["tagline"])) for s in SITES)
open(os.path.join(root, "courses.html"), "w").write("""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Courses</title>
<meta name="description" content="All course sites in one list.">
<link rel="stylesheet" href="core/app.css">
</head>
<body>
<main>
<h1>Courses</h1>
<p class="lead">Pick a site to start learning.</p>
<h2>All sites</h2>
<div class="grid">
%s
</div>
</main>
</body>
</html>
""" % cards)
print("built", len(SITES), "sites")
