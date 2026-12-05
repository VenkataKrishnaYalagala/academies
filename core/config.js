// Shared settings for every course site.
// Leave FIREBASE empty: progress is then saved on the student's own device.
// To turn on Google sign-in (progress follows the student to any device),
// create a free Firebase project, enable Google sign-in and Firestore,
// and paste the web app config here.
window.CORE_CONFIG = {
  FIREBASE: null
  // FIREBASE: { apiKey: "", authDomain: "", projectId: "", appId: "" }
};
