// Default content. In demo mode this fills the browser store on first visit.
// With Supabase, the same content is inserted by supabase/schema.sql.
window.GARUDA_SEED = {
  // Social links per branch. Facebook and Instagram are placeholders: replace them in Admin > Branch links.
  officialPapers: "https://gate2026.iitg.ac.in/",
  links: {
    CS: { youtube: "https://www.youtube.com/@garudagateacademy" }
  },
  placeholderSocial: { facebook: "https://www.facebook.com/", instagram: "https://www.instagram.com/" },

  settings: {
    brand: "Garuda GATE Academy",
    tagline: "GATE coaching for every engineering branch, in Hyderabad and online.",
    whatsapp: "916303264958",
    phone_display: "+91 63032 64958",
    email: "hello@garudagate.in",
    address: "Hyderabad, Telangana (full centre address coming soon)",
    hours: "Mon–Sat, 9:00 am – 8:00 pm",
    founder_name: "Krishna",
    founder_role: "Founder and lead faculty, Engineering Mathematics and General Aptitude",
    founder_bio:
      "Krishna is a mathematics educator who has taught school mathematics, JEE mathematics and aptitude for competitive exams. He started Garuda to give GATE aspirants in every branch the same thing: a clear path through the syllabus, honest test practice, and a teacher who answers their doubts.",
    founder_points: [
      "Teaches Engineering Mathematics and General Aptitude, the two papers every branch shares",
      "Builds each topic from basics to GATE level, with previous-year questions at every step",
      "[Placeholder] Your GATE score, degrees and years of teaching go here"
    ]
  },

  // Periodic table of GATE: family colour groups + core subjects (edit freely)
  families: {
    comp: { name: "Computing and data", color: "#6D4AFF" },
    elec: { name: "Electrical and electronics", color: "#1877F2" },
    mech: { name: "Mechanical and production", color: "#FF5F1F" },
    civil: { name: "Civil and earth", color: "#0E9F7E" },
    chem: { name: "Chemical, bio and materials", color: "#E0337E" },
    sci: { name: "Engineering sciences", color: "#D99A00" }
  },
  papers: [
    { code: "CS", examside: "gate-cse", name: "Computer Science and Information Technology", fam: "comp", youtube: "https://www.youtube.com/@garudagateacademy", subjects: ["Discrete Mathematics", "Digital Logic", "Computer Organisation", "Programming and Data Structures", "Algorithms", "Theory of Computation", "Compiler Design", "Operating Systems", "Databases", "Computer Networks"] },
    { code: "DA", examside: "gate-da", name: "Data Science and Artificial Intelligence", fam: "comp", subjects: ["Probability and Statistics", "Linear Algebra", "Calculus and Optimisation", "Programming, Data Structures and Algorithms", "Database Management and Warehousing", "Machine Learning", "Artificial Intelligence"] },
    { code: "EC", examside: "gate-ece", name: "Electronics and Communication Engineering", fam: "elec", subjects: ["Networks", "Signals and Systems", "Electronic Devices", "Analog Circuits", "Digital Circuits", "Control Systems", "Communications", "Electromagnetics"] },
    { code: "EE", examside: "gate-ee", name: "Electrical Engineering", fam: "elec", subjects: ["Electric Circuits", "Electromagnetic Fields", "Signals and Systems", "Electrical Machines", "Power Systems", "Control Systems", "Measurements", "Analog and Digital Electronics", "Power Electronics"] },
    { code: "IN", examside: "gate-in", name: "Instrumentation Engineering", fam: "elec", subjects: ["Electrical Circuits", "Signals and Systems", "Control Systems", "Analog and Digital Electronics", "Measurements", "Sensors and Industrial Instrumentation", "Communication and Optical Instrumentation"] },
    { code: "BM", name: "Biomedical Engineering", fam: "elec", subjects: ["Electrical Circuits", "Signals and Systems", "Analog and Digital Electronics", "Measurements and Control", "Sensors and Bioinstrumentation", "Human Anatomy and Physiology", "Biomechanics", "Medical Imaging", "Biomaterials"] },
    { code: "ME", examside: "gate-me", name: "Mechanical Engineering", fam: "mech", subjects: ["Engineering Mechanics", "Mechanics of Materials", "Theory of Machines", "Vibrations", "Machine Design", "Fluid Mechanics", "Heat Transfer", "Thermodynamics", "Manufacturing", "Industrial Engineering"] },
    { code: "PI", examside: "gate-pi", name: "Production and Industrial Engineering", fam: "mech", subjects: ["Engineering Mechanics and Materials", "Machine Design", "Thermal and Fluids Engineering", "Manufacturing Processes", "Quality and Reliability", "Industrial Engineering", "Operations Research"] },
    { code: "AE", name: "Aerospace Engineering", fam: "mech", subjects: ["Flight Mechanics", "Space Dynamics", "Aerodynamics", "Aerospace Structures", "Propulsion"] },
    { code: "NM", name: "Naval Architecture and Marine Engineering", fam: "mech", subjects: ["Ship Geometry and Hydrostatics", "Marine Hydrodynamics", "Marine Structures", "Marine Dynamics", "Marine Engineering"] },
    { code: "CE", examside: "gate-ce", name: "Civil Engineering", fam: "civil", subjects: ["Structural Engineering", "Geotechnical Engineering", "Water Resources", "Environmental Engineering", "Transportation", "Geomatics"] },
    { code: "MN", name: "Mining Engineering", fam: "civil", subjects: ["Mine Development and Surveying", "Geomechanics", "Mining Methods and Machinery", "Mine Ventilation and Environment", "Mine Economics and Planning"] },
    { code: "AG", name: "Agricultural Engineering", fam: "civil", subjects: ["Farm Machinery", "Farm Power", "Soil and Water Conservation", "Irrigation and Drainage", "Agricultural Process Engineering", "Dairy and Food Engineering"] },
    { code: "PE", name: "Petroleum Engineering", fam: "civil", subjects: ["Petroleum Exploration", "Oil and Gas Well Drilling", "Reservoir Engineering", "Production Operations", "Health, Safety and Environment"] },
    { code: "ES", name: "Environmental Science and Engineering", fam: "civil", subjects: ["Environmental Chemistry", "Environmental Microbiology", "Water and Wastewater", "Air Pollution", "Solid Waste Management", "Global Environmental Issues"] },
    { code: "CH", name: "Chemical Engineering", fam: "chem", subjects: ["Process Calculations", "Thermodynamics", "Fluid Mechanics", "Heat Transfer", "Mass Transfer", "Reaction Engineering", "Process Control", "Plant Design and Economics"] },
    { code: "BT", name: "Biotechnology", fam: "chem", subjects: ["Biochemistry", "Microbiology", "Cell and Molecular Biology", "Genetics", "Bioprocess Engineering", "Recombinant DNA Technology", "Plant and Animal Biotechnology"] },
    { code: "MT", name: "Metallurgical Engineering", fam: "chem", subjects: ["Thermodynamics and Rate Processes", "Extractive Metallurgy", "Physical Metallurgy", "Mechanical Metallurgy", "Manufacturing Processes"] },
    { code: "TF", name: "Textile Engineering and Fibre Science", fam: "chem", subjects: ["Textile Fibres", "Yarn Manufacture", "Fabric Manufacture", "Textile Testing", "Chemical Processing"] },
    { code: "XE", name: "Engineering Sciences", fam: "sci", subjects: ["Engineering Mathematics (compulsory)", "Fluid Mechanics", "Materials Science", "Solid Mechanics", "Thermodynamics", "Polymer Science", "Food Technology", "Atmospheric and Oceanic Sciences"] }
  ],

  branches: [
    ["CS", "Computer Science and Information Technology"],
    ["DA", "Data Science and Artificial Intelligence"],
    ["EC", "Electronics and Communication"],
    ["EE", "Electrical Engineering"],
    ["ME", "Mechanical Engineering"],
    ["CE", "Civil Engineering"],
    ["CH", "Chemical Engineering"],
    ["IN", "Instrumentation Engineering"],
    ["PI", "Production and Industrial"],
    ["AE", "Aerospace Engineering"],
    ["BM", "Biomedical Engineering"],
    ["BT", "Biotechnology"],
    ["AG", "Agricultural Engineering"],
    ["ES", "Environmental Science and Engg."],
    ["MN", "Mining Engineering"],
    ["MT", "Metallurgical Engineering"],
    ["NM", "Naval Architecture and Marine"],
    ["PE", "Petroleum Engineering"],
    ["TF", "Textile Engg. and Fibre Science"],
    ["XE", "Engineering Sciences"]
  ],

  courses: [
    {
      id: "full-online",
      title: "Full GATE course, online",
      kind: "course",
      price: 34999,
      price_note: "per year (sample fee)",
      summary: "Complete syllabus for your branch with live classes, recordings, Engineering Mathematics and General Aptitude.",
      features: ["Live classes with recordings", "Full branch syllabus + Maths + Aptitude", "Weekly topic tests", "Doubt support on WhatsApp"],
      order: 1
    },
    {
      id: "full-hybrid",
      title: "Full GATE course, classroom + online",
      kind: "course",
      price: 49999,
      price_note: "per year (sample fee)",
      summary: "Attend at the Hyderabad centre and keep online access to every class you miss.",
      features: ["Classroom batches in Hyderabad", "All online course access", "Printed notes", "Monthly one-to-one review"],
      order: 2
    },
    {
      id: "test-series",
      title: "GATE test series",
      kind: "tests",
      price: 2499,
      price_note: "per branch (sample fee)",
      summary: "Topic tests, subject tests and full-length mocks in the real GATE exam format.",
      features: ["Full-length mocks with negative marking", "MCQ, MSQ and NAT questions", "Detailed solutions", "Score history in your dashboard"],
      order: 3
    },
    {
      id: "mentorship",
      title: "One-to-one mentorship",
      kind: "mentorship",
      price: 2999,
      price_note: "per month (sample fee)",
      summary: "A personal study plan, weekly calls and someone who checks you are on track.",
      features: ["Personal study plan", "Weekly 1-on-1 call", "Mock test analysis", "Interview and PSU guidance"],
      order: 4
    }
  ],

  resources: [
    { id: "r1", title: "General Aptitude: units digit, all patterns", type: "Notes", branch: "All", url: "https://www.youtube.com/@AptitudeMindPlus", order: 1 },
    { id: "r2", title: "GATE previous-year papers (official archive)", type: "PYQ", branch: "All", url: "https://gate2026.iitg.ac.in/", order: 2 },
    { id: "r3", title: "Engineering Mathematics: linear algebra formula sheet", type: "Notes", branch: "All", url: "#", order: 3 },
    { id: "r4", title: "CS: discrete mathematics solved PYQs", type: "PYQ", branch: "CS", url: "#", order: 4 }
  ],

  tests: [
    {
      id: "ga-mini-1",
      title: "General Aptitude mini mock 1",
      branch: "All",
      duration_min: 15,
      free: true,
      description: "8 questions in GATE format. Same for every branch.",
      questions: [
        { type: "NAT", marks: 1, text: "The units digit of 7^2026 is ____.", answer: [9, 9], solution: "Units digits of powers of 7 repeat every 4: 7, 9, 3, 1. 2026 leaves remainder 2 when divided by 4, so the units digit is 9." },
        { type: "MCQ", marks: 1, text: "Choose the word most similar in meaning to 'frugal'.", options: ["Wasteful", "Economical", "Generous", "Careless"], answer: 1, solution: "Frugal means careful with money, i.e. economical." },
        { type: "MCQ", marks: 1, text: "A train 150 m long passes a pole in 10 seconds. Its speed in km/h is", options: ["45", "54", "60", "15"], answer: 1, solution: "Speed = 150/10 = 15 m/s = 15 × 18/5 = 54 km/h." },
        { type: "MCQ", marks: 2, text: "If x + 1/x = 3, then x² + 1/x² equals", options: ["9", "7", "11", "5"], answer: 1, solution: "(x + 1/x)² = x² + 2 + 1/x² = 9, so x² + 1/x² = 7." },
        { type: "NAT", marks: 2, text: "A sum doubles in 5 years at simple interest. The annual rate of interest, in percent, is ____.", answer: [20, 20], solution: "Interest equals the principal P in 5 years, so P × r × 5 / 100 = P, giving r = 20%." },
        { type: "MSQ", marks: 2, text: "Which of the following numbers are prime?", options: ["91", "97", "101", "111"], answer: [1, 2], solution: "91 = 7 × 13 and 111 = 3 × 37 are composite. 97 and 101 are prime." },
        { type: "MCQ", marks: 2, text: "Pointing to a man, Riya says, 'He is the son of my grandfather's only son.' The man is Riya's", options: ["Cousin", "Uncle", "Brother", "Father"], answer: 2, solution: "Her grandfather's only son is her father, and her father's son is her brother." },
        { type: "NAT", marks: 1, text: "The average of the first 10 natural numbers is ____. (Answer to one decimal place)", answer: [5.5, 5.5], solution: "(1 + 10) / 2 = 5.5." }
      ]
    },
    {
      id: "cs-dm-1",
      title: "CS: discrete maths and algorithms",
      branch: "CS",
      duration_min: 20,
      free: true,
      description: "8 GATE-style questions on graphs, counting and complexity.",
      questions: [
        { type: "NAT", marks: 1, text: "The number of edges in a complete graph on 10 vertices is ____.", answer: [45, 45], solution: "K₁₀ has 10 × 9 / 2 = 45 edges." },
        { type: "MCQ", marks: 1, text: "The worst-case time complexity of binary search on a sorted array of n elements is", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 1, solution: "Each comparison halves the search range, giving O(log n)." },
        { type: "MCQ", marks: 2, text: "The solution of the recurrence T(n) = 2T(n/2) + n is", options: ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(log n)"], answer: 1, solution: "Master theorem case 2: a = 2, b = 2, f(n) = n = n^(log₂2), so T(n) = Θ(n log n)." },
        { type: "NAT", marks: 2, text: "The number of binary strings of length 5 that contain exactly two 1s is ____.", answer: [10, 10], solution: "Choose 2 positions out of 5: C(5,2) = 10." },
        { type: "MSQ", marks: 2, text: "Which of the following sorting algorithms are stable in their standard form?", options: ["Merge sort", "Quick sort", "Insertion sort", "Heap sort"], answer: [0, 2], solution: "Merge sort and insertion sort are stable. Standard quick sort and heap sort are not." },
        { type: "MCQ", marks: 1, text: "A tree with 12 vertices has how many edges?", options: ["12", "11", "13", "10"], answer: 1, solution: "A tree with n vertices has n − 1 edges." },
        { type: "MCQ", marks: 2, text: "The minimum number of colours needed to properly colour the vertices of a cycle with 7 vertices is", options: ["2", "3", "4", "7"], answer: 1, solution: "Odd cycles are not bipartite, so they need 3 colours." },
        { type: "NAT", marks: 1, text: "The number of distinct subsets of a set with 6 elements is ____.", answer: [64, 64], solution: "2⁶ = 64." }
      ]
    }
  ]
};
