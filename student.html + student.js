<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Student Dashboard</title>
<link rel="stylesheet" href="style.css">
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-storage-compat.js"></script>
<script src="student.js" defer></script>
</head>
<body>
  <div class="container">
    <h1>Welcome Student</h1>
    <button id="logoutBtn">Logout</button>
    <input type="text" id="search" placeholder="Search by course">
    <div id="examList"></div>
  </div>
</body>
</html>
// Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

const examList = document.getElementById('examList');
const logoutBtn = document.getElementById('logoutBtn');
const searchInput = document.getElementById('search');

// Logout
logoutBtn.addEventListener('click', () => {
  auth.signOut().then(() => {
    window.location.href = 'index.html';
  });
});

// Display exams
function loadExams() {
  db.collection('exams').onSnapshot(snapshot => {
    examList.innerHTML = '';
    snapshot.forEach(doc => {
      const data = doc.data();
      const examDiv = document.createElement('div');
      examDiv.className = 'exam';
      examDiv.innerHTML = `
        <h3>${data.course} (${data.term})</h3>
        <p>Type: ${data.type}</p>
        <a href="${data.fileUrl}" target="_blank">View / Download</a>
      `;
      examList.appendChild(examDiv);
    });
  });
}

// Search filter
searchInput.addEventListener('input', () => {
  const filter = searchInput.value.toLowerCase();
  document.querySelectorAll('.exam').forEach(exam => {
    const course = exam.querySelector('h3').textContent.toLowerCase();
    exam.style.display = course.includes(filter) ? 'block' : 'none';
  });
});

auth.onAuthStateChanged(user => {
  if(user) loadExams();
  else window.location.href = 'index.html';
});
