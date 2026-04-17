document.addEventListener('DOMContentLoaded', () => {

    // Auth Check
    if (localStorage.getItem('currentUserRole') !== 'Student') {
        window.location.href = 'login.html';
        return;
    }

    const regNo = localStorage.getItem('currentStudentRegNo');
    const storedData = localStorage.getItem('studentData');
    
    if (!storedData || !regNo) {
        window.location.href = 'login.html';
        return;
    }

    const students = JSON.parse(storedData);
    const student = students.find(s => s.regNo === regNo);

    if (!student) {
        localStorage.removeItem('currentUserRole');
        localStorage.removeItem('currentStudentRegNo');
        window.location.href = 'login.html';
        return;
    }

    // Elements
    const studentInitials = document.getElementById('studentInitials');
    const studentName = document.getElementById('studentName');
    const studentRegNoLabel = document.getElementById('studentRegNoLabel');
    const myGpaVal = document.getElementById('myGpaVal');
    const classAvgVal = document.getElementById('classAvgVal');
    const percentileValue = document.getElementById('percentileValue');
    const insightMessage = document.getElementById('insightMessage');
    const studentLogout = document.getElementById('studentLogout');

    // Set up standard logic or skip the view switching since there is only one view.
    // View Navigation Logic
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    const views = {
        'nav-performance': document.getElementById('view-performance'),
        'nav-messages': document.getElementById('view-messages'),
        'nav-announcements': document.getElementById('view-announcements'),
        'nav-attendance': document.getElementById('view-attendance')
    };
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(n => n.parentElement.classList.remove('active'));
            link.parentElement.classList.add('active');
            Object.values(views).forEach(v => { if(v) v.style.display = 'none'; });
            const viewId = link.parentElement.getAttribute('id');
            if (views[viewId]) {
                views[viewId].style.display = 'block';
            }
        });
    });

    // Populate Sidebar
    const firstName = student.firstName;
    const lastName = student.lastName;
    studentName.textContent = `${firstName} ${lastName}`;
    studentInitials.textContent = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
    studentRegNoLabel.textContent = `RegNo: ${student.regNo}`;

    // Calculate Class Stats
    const myGpa = parseFloat(student.gpa);
    
    // Convert all GPAs to floats
    const allGpas = students.map(s => parseFloat(s.gpa));
    const totalGpa = allGpas.reduce((sum, val) => sum + val, 0);
    const avgGpa = (totalGpa / allGpas.length || 0);
    
    // Percentile logic (Top X%)
    // Number of students with GPA strictly HIGHER than me
    const higherStudents = allGpas.filter(g => g > myGpa).length;
    // Ex: if 0 people are higher, I am in the top (0/Total)*100 = 0%
    const topPercentile = students.length > 1 ? Math.round((higherStudents / students.length) * 100) : 0;

    // Display
    myGpaVal.textContent = myGpa.toFixed(2);
    classAvgVal.textContent = avgGpa.toFixed(2);
    percentileValue.textContent = `Top ${topPercentile}%`;

    // Insight calculation
    const diff = (myGpa - avgGpa).toFixed(2);
    
    if (myGpa > avgGpa) {
        insightMessage.innerHTML = `Great job! Your GPA is <strong>${diff} points above</strong> the class average of ${avgGpa.toFixed(2)}. Keep up the excellent work!`;
        insightMessage.parentElement.previousElementSibling.style.color = '#38e29d'; // Neon green
        insightMessage.previousElementSibling.style.color = '#38e29d';
    } else if (myGpa < avgGpa) {
        insightMessage.innerHTML = `Your GPA is <strong>${Math.abs(diff)} points below</strong> the class average of ${avgGpa.toFixed(2)}. There is room for improvement, keep pushing!`;
        insightMessage.parentElement.previousElementSibling.style.color = '#f7556a'; // Red
        insightMessage.previousElementSibling.style.color = '#f7556a';
        myGpaVal.classList.remove('highlight');
        myGpaVal.style.color = 'white';
    } else {
        insightMessage.innerHTML = `Your GPA is exactly on par with the class average of ${avgGpa.toFixed(2)}. Consistent work!`;
    }

    // Announcements Logic
    const announcementListStudent = document.getElementById('announcementListStudent');
    function loadAnnouncements() {
        if (!announcementListStudent) return;
        const storedData = localStorage.getItem('announcementData');
        const data = storedData ? JSON.parse(storedData) : [
            { id: 1, title: "Welcome to the New Semester!", content: "Classes start on Monday. Please review your schedules in the dashboard. If you need assistance, please contact the administration.", date: new Date().toISOString().split('T')[0], author: "Admin User" }
        ];
        
        announcementListStudent.innerHTML = '';
        if (data.length === 0) {
            announcementListStudent.innerHTML = '<p style="color: var(--text-secondary);">No announcements at this time.</p>';
            return;
        }
        data.forEach(ann => {
            const div = document.createElement('div');
            div.style.cssText = 'background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 8px; padding: 16px;';
            div.innerHTML = `
                <h4 style="margin-bottom: 8px;font-size: 16px;font-weight: 600;">${ann.title}</h4>
                <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 12px;"><i class="fa-solid fa-calendar"></i> ${ann.date} • <i class="fa-solid fa-user"></i> ${ann.author}</div>
                <p style="font-size: 14px; line-height: 1.5; color: var(--text-primary); white-space: pre-wrap;">${ann.content}</p>
            `;
            announcementListStudent.appendChild(div);
        });
    }
    
    loadAnnouncements();

    // Attendance Logic
    const attendancePercentVal = document.getElementById('attendancePercentVal');
    const studentAttendanceTableBody = document.getElementById('studentAttendanceTableBody');
    
    function loadStudentAttendance() {
        if (!studentAttendanceTableBody) return;
        
        const storedData = localStorage.getItem('attendanceData');
        const attendanceData = storedData ? JSON.parse(storedData) : [];
        
        // Filter and sort by date descending
        const myRecords = [];
        attendanceData.forEach(day => {
            if (day.records && day.records[regNo]) {
                myRecords.push({ date: day.date, status: day.records[regNo] });
            }
        });
        
        myRecords.sort((a, b) => b.date.localeCompare(a.date));
        
        studentAttendanceTableBody.innerHTML = '';
        if (myRecords.length === 0) {
            studentAttendanceTableBody.innerHTML = '<tr><td colspan="2" style="text-align:center;">No attendance records found yet.</td></tr>';
            attendancePercentVal.textContent = "N/A";
            attendancePercentVal.classList.remove('highlight');
            attendancePercentVal.style.color = 'white';
            return;
        }
        
        let totalDays = myRecords.length;
        let presentDays = 0;
        
        myRecords.forEach(record => {
            if (record.status === 'Present' || record.status === 'Late') {
                presentDays++;
            }
            
            const tr = document.createElement('tr');
            let color = 'white';
            if (record.status === 'Present') color = '#38e29d';
            else if (record.status === 'Absent') color = '#f7556a';
            else if (record.status === 'Late') color = '#f3ca20';
            
            tr.innerHTML = `
                <td>${record.date}</td>
                <td style="color: ${color}; font-weight: 600;">${record.status}</td>
            `;
            studentAttendanceTableBody.appendChild(tr);
        });
        
        let percentage = Math.round((presentDays / totalDays) * 100);
        attendancePercentVal.textContent = percentage + "%";
        
        if (percentage < 75) {
            attendancePercentVal.classList.remove('highlight');
            attendancePercentVal.style.color = '#f7556a';
        } else {
            attendancePercentVal.classList.add('highlight');
            attendancePercentVal.style.color = '#38e29d';
        }
    }
    
    loadStudentAttendance();

    // Messaging Logic (Student)
    const studentChatMessages = document.getElementById('studentChatMessages');
    const studentChatForm = document.getElementById('studentChatForm');
    const studentChatMessageInput = document.getElementById('studentChatMessageInput');

    function getMessagesData() {
        const data = localStorage.getItem('messagesData');
        return data ? JSON.parse(data) : {};
    }

    function saveMessagesData(data) {
        localStorage.setItem('messagesData', JSON.stringify(data));
    }

    function renderStudentChat() {
        if (!studentChatMessages) return;
        
        const msgData = getMessagesData();
        const history = msgData[regNo] || [];
        
        studentChatMessages.innerHTML = '';
        if (history.length === 0) {
            studentChatMessages.innerHTML = '<div style="margin: auto; color: var(--text-secondary); text-align: center;">Send a message to contact administration.</div>';
            return;
        }
        
        history.forEach(msg => {
            const isSentByStudent = msg.sender === 'Student';
            const wrapper = document.createElement('div');
            wrapper.className = 'chat-bubble-wrapper ' + (isSentByStudent ? 'sent' : 'received');
            
            wrapper.innerHTML = `
                <div class="chat-bubble">${msg.text}</div>
                <div class="chat-timestamp ${isSentByStudent ? 'sent' : 'received'}">${msg.timestamp}</div>
            `;
            studentChatMessages.appendChild(wrapper);
        });
        
        studentChatMessages.scrollTop = studentChatMessages.scrollHeight;
    }

    if (studentChatForm) {
        studentChatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = studentChatMessageInput.value.trim();
            if (!text) return;
            
            const msgData = getMessagesData();
            if (!msgData[regNo]) {
                msgData[regNo] = [];
            }
            
            msgData[regNo].push({
                sender: 'Student',
                text: text,
                timestamp: new Date().toLocaleString()
            });
            
            saveMessagesData(msgData);
            studentChatMessageInput.value = '';
            renderStudentChat();
        });
        
        renderStudentChat();
    }

    // Logout
    studentLogout.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentUserRole');
        localStorage.removeItem('currentStudentRegNo');
        window.location.href = 'login.html';
    });

});
