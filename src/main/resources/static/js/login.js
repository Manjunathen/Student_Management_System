document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const roleSelect = document.getElementById('loginRole');
    const regNoInput = document.getElementById('loginRegNo');
    const passwordInput = document.getElementById('loginPassword');
    const togglePasswordBtn = document.getElementById('togglePasswordBtn');

    // Toggle password visibility
    togglePasswordBtn.addEventListener('click', () => {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            togglePasswordBtn.classList.remove('fa-eye-slash');
            togglePasswordBtn.classList.add('fa-eye');
        } else {
            passwordInput.type = 'password';
            togglePasswordBtn.classList.remove('fa-eye');
            togglePasswordBtn.classList.add('fa-eye-slash');
        }
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const role = roleSelect.value;
        const regNo = regNoInput.value;
        const password = passwordInput.value;

        if (role === 'Staff') {
            if (regNo === '12345' && password === '11111') {
                localStorage.setItem('currentUserRole', 'Staff');
                window.location.href = 'index.html';
            } else {
                alert('Invalid Staff Credentials! (Hint: 12345 / 11111)');
            }
        } else if (role === 'Student') {
            if (password !== '00000') {
                alert('Invalid Student Password! (Hint: 00000)');
                return;
            }

            // Check if student exists in localStorage
            const storedData = localStorage.getItem('studentData');
            let students = storedData ? JSON.parse(storedData) : [];
            
            // Default mock data fallback if none
            if (students.length === 0) {
                students = [
                    { regNo: "1013", firstName: "Madhesh", lastName: "M", major: "computer", phone: "555555555", gpa: 8.60, dob: "2005-03-23" },
                    { regNo: "4507", firstName: "manju", lastName: "nathen", major: "computer", phone: "123456789", gpa: 9.50, dob: "2005-12-03" },
                    { regNo: "9377", firstName: "manish", lastName: "madhavan", major: "computer", phone: "444444444", gpa: 8.60, dob: "2005-11-03" }
                ];
                localStorage.setItem('studentData', JSON.stringify(students));
            }

            const studentData = students.find(s => s.regNo === regNo);
            
            if (studentData) {
                localStorage.setItem('currentUserRole', 'Student');
                localStorage.setItem('currentStudentRegNo', regNo);
                window.location.href = 'student.html';
            } else {
                alert('Student Register Number not found in the database!');
            }
        }
    });
});
