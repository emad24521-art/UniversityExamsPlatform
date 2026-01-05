<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Admin Dashboard</title>
<link rel="stylesheet" href="style.css">
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.2/firebase-storage-compat.js"></script>
<script src="admin.js" defer></script>
</head>
<body>
  <div class="container">
    <h1>Welcome Admin</h1>
    <button id="logoutBtn">Logout</button>
    
    <h2>Upload New Exam</h2>
    <input type="text" id="course" placeholder="Course Name">
    <input type="text" id="term" placeholder="Year/Term">
    <input type="text" id="type" placeholder="Exam Type (Midterm/Final)">
    <input type="file" id="fileInput">
    <button id="uploadBtn">Upload Exam</button>
    
    <h2>Existing Exams</h2>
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

const logoutBtn = document.getElementById('logoutBtn');
const uploadBtn = document.getElementById('uploadBtn');
const courseInput = document.getElementById('course');
const termInput = document.getElementById('term');
const typeInput = document.getElementById('type');
const fileInput = document.getElementById('fileInput');
const examList = document.getElementById('examList');

// Logout
logoutBtn.addEventListener('click', () => {
  auth.signOut().then(() => {
    window.location.href = 'index.html';
  });
});

// Upload Exam
uploadBtn.addEventListener('click', () => {
  const file = fileInput.files[0];
  const course = courseInput.value;
  const term = termInput.value;
  const type = typeInput.value;

  if(!file || !course || !term || !type) return alert('Fill all fields');

  const storageRef = storage.ref('exams/' + file.name);
  storageRef.put(file).then(snapshot => {
    snapshot.ref.getDownloadURL().then(url => {
      db.collection('exams').add({
        course,
        term,
        type,
        fileUrl: url
      }).then(() => {
        alert('Exam uploaded successfully');
        courseInput.value = termInput.value = typeInput.value = '';
        fileInput.value = '';
      });
    });
  });
});

// Load existing exams
function loadExams() {
  db.collection('exams').onSnapshot(snapshot => {
    examList.innerHTML = '';
    snapshot.forEach(doc => {
      const data = doc.data();
      const div = document.createElement('div');
      div.className = 'exam';
      div.innerHTML = `
        <h3>${data.course} (${data.term})</h3>
        <p>Type: ${data.type}</p>
        <a href="${data.fileUrl}" target="_blank">View</a>
        <button onclick="deleteExam('${doc.id}')">Delete</button>
      `;
      examList.appendChild(div);
    });
  });
}

window.deleteExam = function(id) {
  if(confirm('Are you sure?')) {
    db.collection('exams').doc(id).delete();
  }
}

auth.onAuthStateChanged(user => {
  if(user) loadExams();
  else window.location.href = 'index.html';
});
