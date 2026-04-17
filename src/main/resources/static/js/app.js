document.addEventListener('DOMContentLoaded', () => {
    
    // Auth Check
    if (localStorage.getItem('currentUserRole') !== 'Staff') {
        window.location.href = 'login.html';
        return;
    }

    // Elements: Navigation
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    const views = {
        'nav-dashboard': document.getElementById('view-dashboard'),
        'nav-students': document.getElementById('view-students'),
        'nav-reports': document.getElementById('view-reports'),
        'nav-announcements': document.getElementById('view-announcements'),
        'nav-attendance': document.getElementById('view-attendance'),
        'nav-messages': document.getElementById('view-messages'),
        'nav-settings': document.getElementById('view-settings')
    };
    
    // Elements: Dashboard Stats
    const statTotal = document.getElementById('statTotal');
    const statGpa = document.getElementById('statGpa');
    const statMajors = document.getElementById('statMajors');

    // Elements: Export Report
    const btnExportCsv = document.getElementById('btnExportCsv');

    // Elements: Students
    const studentTableBody = document.getElementById('studentTableBody');
    const reportTableBody = document.getElementById('reportTableBody'); // New element
    const showingText = document.getElementById('showingText');
    const addStudentBtn = document.getElementById('addStudentBtn');
    const studentModal = document.getElementById('studentModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const studentForm = document.getElementById('studentForm');
    const modalTitle = document.getElementById('modalTitle');
    const searchInput = document.getElementById('searchInput');
    let students = [];
    let isEditing = false;
    let currentEditingRegNo = null;

    // View Navigation Logic
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all navs
            navLinks.forEach(n => n.parentElement.classList.remove('active'));
            // Add active class to clicked
            link.parentElement.classList.add('active');

            // Hide all views
            Object.values(views).forEach(v => { if(v) v.style.display = 'none'; });

            // Show selected view
            const viewId = link.parentElement.getAttribute('id');
            if (views[viewId]) {
                views[viewId].style.display = 'block';
            }

            // Special logic: The Students table is shared between Dashboard and Students view
            if (viewId === 'nav-dashboard' || viewId === 'nav-students') {
                views['nav-students'].style.display = 'block';
            }
        });
    });

    // Default mock data if empty
    const defaultStudents = [
        { regNo: "1013", firstName: "Madhesh", lastName: "M", major: "computer", phone: "555555555", gpa: 8.60, dob: "2005-03-23" },
        { regNo: "4507", firstName: "manju", lastName: "nathen", major: "computer", phone: "123456789", gpa: 9.50, dob: "2005-12-03" },
        { regNo: "9377", firstName: "manish", lastName: "madhavan", major: "computer", phone: "444444444", gpa: 8.60, dob: "2005-11-03" }
    ];

    function updateDashboardStats() {
        statTotal.textContent = students.length;
        
        if (students.length === 0) {
            statGpa.textContent = "0.00";
            statMajors.textContent = "0";
            return;
        }

        const totalGpa = students.reduce((sum, s) => sum + parseFloat(s.gpa), 0);
        statGpa.textContent = (totalGpa / students.length).toFixed(2);

        const uniqueMajors = new Set(students.map(s => s.major.trim().toLowerCase()));
        statMajors.textContent = uniqueMajors.size;
    }

    function loadStudents() {
        const storedData = localStorage.getItem('studentData');
        if (storedData) {
            students = JSON.parse(storedData);
        } else {
            students = [...defaultStudents];
            localStorage.setItem('studentData', JSON.stringify(students));
        }
        updateMajorDropdown();
        applyFilters(); 
        if (document.getElementById('attendanceTableBody')) {
            renderAttendanceTable();
        }
        if (typeof window.renderThreadList === 'function') {
            window.renderThreadList();
        }
    }

    function saveStudents() {
        localStorage.setItem('studentData', JSON.stringify(students));
        updateMajorDropdown();
        applyFilters(); 
    }

    function updateMajorDropdown() {
        const filterMajor = document.getElementById('filterMajor');
        if (!filterMajor) return;
        const currentSelection = filterMajor.value;
        const uniqueMajors = [...new Set(students.map(s => s.major.trim().toLowerCase()))];
        
        filterMajor.innerHTML = '<option value="all">All Majors</option>';
        uniqueMajors.forEach(major => {
            const option = document.createElement('option');
            option.value = major.toLowerCase();
            // Capitalize 
            option.textContent = major.charAt(0).toUpperCase() + major.slice(1);
            filterMajor.appendChild(option);
        });

        if (uniqueMajors.includes(currentSelection.toLowerCase()) || currentSelection === 'all') {
            filterMajor.value = currentSelection;
        } else {
            filterMajor.value = 'all';
        }
    }

    function renderTable(data) {
        studentTableBody.innerHTML = '';
        data.forEach(student => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${student.regNo}</td>
                <td>${student.firstName}</td>
                <td>${student.lastName}</td>
                <td>${student.major}</td>
                <td>${student.phone}</td>
                <td>${parseFloat(student.gpa).toFixed(2)}</td>
                <td>${student.dob}</td>
                <td class="action-btns">
                    <button class="action-btn edit" data-regno="${student.regNo}">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="action-btn delete" data-regno="${student.regNo}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            studentTableBody.appendChild(tr);
        });
        
        showingText.textContent = `Showing 1-${data.length} of ${data.length} students`;
        
        document.querySelectorAll('.edit').forEach(btn => btn.addEventListener('click', handleEditClick));
        document.querySelectorAll('.delete').forEach(btn => btn.addEventListener('click', handleDeleteClick));

        updateDashboardStats();
        renderReports(data);
    }

    function renderReports(data) {
        if (!reportTableBody) return;
        reportTableBody.innerHTML = '';
        
        const allGpas = data.map(s => parseFloat(s.gpa));
        const avgGpa = allGpas.length ? (allGpas.reduce((sum, val) => sum + val, 0) / allGpas.length) : 0;

        data.forEach(student => {
            const studentGpa = parseFloat(student.gpa);
            const isBelow = studentGpa < avgGpa;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${student.regNo}</strong></td>
                <td>${student.firstName} ${student.lastName}</td>
                <td>${studentGpa.toFixed(2)}</td>
                <td>
                    <span style="color: ${isBelow ? '#f7556a' : '#38e29d'}; font-weight: 600;">
                        ${isBelow ? 'Below Average' : 'Above Average'}
                    </span>
                </td>
            `;
            reportTableBody.appendChild(tr);
        });
    }

    function openModal(editMode = false) {
        isEditing = editMode;
        modalTitle.textContent = editMode ? 'Edit Student' : 'Add New Student';
        studentModal.classList.add('show');
    }

    function closeModal() {
        studentModal.classList.remove('show');
        studentForm.reset();
        document.getElementById('formRegNo').readOnly = false;
        currentEditingRegNo = null;
    }

    addStudentBtn.addEventListener('click', () => openModal(false));
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    const filterMajor = document.getElementById('filterMajor');
    const sortField = document.getElementById('sortField');
    const sortOrder = document.getElementById('sortOrder');

    function applyFilters() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedMajor = filterMajor ? filterMajor.value.toLowerCase() : 'all';
        
        let filtered = students.filter(s => {
            const matchesSearch = s.firstName.toLowerCase().includes(searchTerm) ||
                                  s.lastName.toLowerCase().includes(searchTerm) ||
                                  s.regNo.toLowerCase().includes(searchTerm) ||
                                  s.major.toLowerCase().includes(searchTerm);
            const matchesMajor = selectedMajor === 'all' || s.major.trim().toLowerCase() === selectedMajor;
            return matchesSearch && matchesMajor;
        });

        // Apply Sorting
        const sortBy = sortField ? sortField.value : 'regNo';
        const order = sortOrder ? sortOrder.value : 'asc';

        filtered.sort((a, b) => {
            let valA, valB;
            if (sortBy === 'name') {
                valA = (a.firstName + " " + a.lastName).toLowerCase();
                valB = (b.firstName + " " + b.lastName).toLowerCase();
            } else if (sortBy === 'gpa') {
                valA = parseFloat(a.gpa);
                valB = parseFloat(b.gpa);
            } else { // regNo
                valA = parseInt(a.regNo, 10);
                if (isNaN(valA)) valA = a.regNo.toLowerCase();
                valB = parseInt(b.regNo, 10);
                if (isNaN(valB)) valB = b.regNo.toLowerCase();
            }

            if (valA < valB) return order === 'asc' ? -1 : 1;
            if (valA > valB) return order === 'asc' ? 1 : -1;
            return 0;
        });

        renderTable(filtered);
    }

    searchInput.addEventListener('input', applyFilters);
    if (filterMajor) {
        filterMajor.addEventListener('change', applyFilters);
    }
    if (sortField) {
        sortField.addEventListener('change', applyFilters);
    }
    if (sortOrder) {
        sortOrder.addEventListener('change', applyFilters);
    }

    studentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const gpaVal = parseFloat(document.getElementById('formGpa').value);
        if (gpaVal > 10) {
            alert('Not possible. Enter the correct GPA.');
            return;
        }

        const newStudent = {
            regNo: document.getElementById('formRegNo').value,
            firstName: document.getElementById('formFirstName').value,
            lastName: document.getElementById('formLastName').value,
            major: document.getElementById('formMajor').value,
            phone: document.getElementById('formPhone').value,
            gpa: gpaVal,
            dob: document.getElementById('formDob').value
        };

        if (isEditing) {
            if (newStudent.regNo !== currentEditingRegNo) {
                const exists = students.some(s => s.regNo === newStudent.regNo);
                if (exists) {
                    alert("A student with this Register Number already exists!");
                    return;
                }
            }
            const index = students.findIndex(s => s.regNo === currentEditingRegNo);
            if (index !== -1) students[index] = newStudent;
        } else {
            const exists = students.some(s => s.regNo === newStudent.regNo);
            if (exists) {
                alert("A student with this Register Number already exists!");
                return;
            }
            students.push(newStudent);
        }

        saveStudents();
        closeModal();
    });

    function handleEditClick(e) {
        const regNo = e.currentTarget.getAttribute('data-regno');
        const student = students.find(s => s.regNo === regNo);
        if (student) {
            currentEditingRegNo = student.regNo;
            document.getElementById('formRegNo').value = student.regNo;
            document.getElementById('formRegNo').readOnly = false; 
            document.getElementById('formFirstName').value = student.firstName;
            document.getElementById('formLastName').value = student.lastName;
            document.getElementById('formMajor').value = student.major;
            document.getElementById('formPhone').value = student.phone;
            document.getElementById('formGpa').value = student.gpa;
            document.getElementById('formDob').value = student.dob;
            openModal(true);
        }
    }

    function handleDeleteClick(e) {
        const regNo = e.currentTarget.getAttribute('data-regno');
        if (confirm(`Are you sure you want to delete student ${regNo}?`)) {
            students = students.filter(s => s.regNo !== regNo);
            saveStudents();
        }
    }

    // Export Excel (CSV) Report
    if (btnExportCsv) {
        btnExportCsv.addEventListener('click', () => {
            if (students.length === 0) {
                alert("No students to export!");
                return;
            }
            
            // Create CSV Headers
            const headers = ["Register Number", "First Name", "Last Name", "Major", "Phone", "GPA", "Date of Birth"];
            
            // Map student data to CSV rows
            const csvRows = students.map(s => {
                return [
                    s.regNo,
                    s.firstName,
                    s.lastName,
                    s.major,
                    s.phone,
                    s.gpa,
                    s.dob
                ].map(field => `"${field}"`).join(','); // enclose in quotes to handle commas
            });
            
            // Combine headers and rows
            const csvString = [headers.join(','), ...csvRows].join('\n');
            
            // Create Blob and trigger download
            const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            
            const downloadAnchorNode = document.createElement('a');
            downloadAnchorNode.setAttribute("href", url);
            downloadAnchorNode.setAttribute("download", "Student_Report.csv");
            document.body.appendChild(downloadAnchorNode);
            downloadAnchorNode.click();
            downloadAnchorNode.remove();
            URL.revokeObjectURL(url); // Clean up
        });
    }

    // Announcements Logic (Staff)
    const announcementForm = document.getElementById('announcementForm');
    const announcementListStaff = document.getElementById('announcementListStaff');
    
    function getAnnouncements() {
        const data = localStorage.getItem('announcementData');
        return data ? JSON.parse(data) : [
            { id: 1, title: "Welcome to the New Semester!", content: "Classes start on Monday. Please review your schedules in the dashboard. If you need assistance, please contact the administration.", date: new Date().toISOString().split('T')[0], author: "Admin User" }
        ];
    }
    
    function saveAnnouncements(announcements) {
        localStorage.setItem('announcementData', JSON.stringify(announcements));
    }

    function loadAnnouncements() {
        if (!announcementListStaff) return;
        const data = getAnnouncements();
        announcementListStaff.innerHTML = '';
        if (data.length === 0) {
            announcementListStaff.innerHTML = '<p style="color: var(--text-secondary);">No announcements posted yet.</p>';
            return;
        }
        data.forEach(ann => {
            const div = document.createElement('div');
            div.style.cssText = 'background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 8px; padding: 16px; position: relative;';
            div.innerHTML = `
                <button class="delete-ann-btn" data-id="${ann.id}" style="position: absolute; top: 16px; right: 16px; background: none; border: none; color: #f7556a; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                <h4 style="margin-bottom: 8px;font-size: 16px;font-weight: 600;">${ann.title}</h4>
                <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 12px;"><i class="fa-solid fa-calendar"></i> ${ann.date} • <i class="fa-solid fa-user"></i> ${ann.author}</div>
                <p style="font-size: 14px; line-height: 1.5; color: var(--text-primary); white-space: pre-wrap;">${ann.content}</p>
            `;
            announcementListStaff.appendChild(div);
        });
        
        document.querySelectorAll('.delete-ann-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                if (confirm('Delete this announcement?')) {
                    let anns = getAnnouncements();
                    anns = anns.filter(a => a.id !== id);
                    saveAnnouncements(anns);
                    loadAnnouncements();
                }
            });
        });
    }

    if (announcementForm) {
        announcementForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('annTitle').value;
            const content = document.getElementById('annContent').value;
            let anns = getAnnouncements();
            const newAnn = {
                id: Date.now(),
                title,
                content,
                date: new Date().toISOString().split('T')[0],
                author: "Admin User"
            };
            anns.unshift(newAnn);
            saveAnnouncements(anns);
            announcementForm.reset();
            loadAnnouncements();
        });
        
        // Load initially
        loadAnnouncements();
    }

    // Attendance Logic (Staff)
    const attendanceDateInput = document.getElementById('attendanceDate');
    const attendanceTableBody = document.getElementById('attendanceTableBody');
    const saveAttendanceBtn = document.getElementById('saveAttendanceBtn');

    function getAttendanceData() {
        const data = localStorage.getItem('attendanceData');
        return data ? JSON.parse(data) : [];
    }
    
    function saveAttendanceData(data) {
        localStorage.setItem('attendanceData', JSON.stringify(data));
    }

    function renderAttendanceTable() {
        if (!attendanceTableBody || !attendanceDateInput) return;
        
        const selectedDate = attendanceDateInput.value;
        if (!selectedDate) return;
        
        const attendanceData = getAttendanceData();
        let dayRecord = attendanceData.find(d => d.date === selectedDate);
        if (!dayRecord) {
            dayRecord = { date: selectedDate, records: {} };
        }
        
        attendanceTableBody.innerHTML = '';
        if (students.length === 0) {
            attendanceTableBody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No students registered.</td></tr>';
            return;
        }
        
        // Sort students logically (by regNo usually)
        const sortedStudents = [...students].sort((a,b) => a.regNo.localeCompare(b.regNo));
        
        sortedStudents.forEach(student => {
            const tr = document.createElement('tr');
            
            // default to present if no record
            const currentStatus = dayRecord.records[student.regNo] || 'Present';
            
            tr.innerHTML = `
                <td><strong>${student.regNo}</strong></td>
                <td>${student.firstName} ${student.lastName}</td>
                <td>
                    <select class="attendance-select" data-regno="${student.regNo}" style="padding: 6px; border-radius: 4px; background: #0b0c10; color: white; border: 1px solid var(--border-color); cursor: pointer;">
                        <option value="Present" ${currentStatus === 'Present' ? 'selected' : ''}>Present</option>
                        <option value="Absent" ${currentStatus === 'Absent' ? 'selected' : ''}>Absent</option>
                        <option value="Late" ${currentStatus === 'Late' ? 'selected' : ''}>Late</option>
                    </select>
                </td>
            `;
            attendanceTableBody.appendChild(tr);
        });
    }

    if (attendanceDateInput) {
        // Set default date to today
        attendanceDateInput.value = new Date().toISOString().split('T')[0];
        attendanceDateInput.addEventListener('change', renderAttendanceTable);
    }

    if (saveAttendanceBtn) {
        saveAttendanceBtn.addEventListener('click', () => {
            const selectedDate = attendanceDateInput.value;
            if (!selectedDate) {
                alert("Please select a date first.");
                return;
            }
            
            const selects = document.querySelectorAll('.attendance-select');
            const dailyRecords = {};
            selects.forEach(select => {
                const regNo = select.getAttribute('data-regno');
                dailyRecords[regNo] = select.value;
            });
            
            let attendanceData = getAttendanceData();
            const existingIndex = attendanceData.findIndex(d => d.date === selectedDate);
            if (existingIndex !== -1) {
                attendanceData[existingIndex].records = dailyRecords;
            } else {
                attendanceData.push({ date: selectedDate, records: dailyRecords });
            }
            
            saveAttendanceData(attendanceData);
            alert("Attendance saved successfully for " + selectedDate + "!");
        });
    }

    // Logout logic
    const logoutBtn = document.querySelector('.logout-link');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('currentUserRole');
            window.location.href = 'login.html';
        });
    }

    // Messaging Logic (Staff)
    const staffThreadList = document.getElementById('staffThreadList');
    const staffChatMessages = document.getElementById('staffChatMessages');
    const staffChatHeaderName = document.getElementById('staffChatHeaderName');
    const staffChatInputArea = document.getElementById('staffChatInputArea');
    const staffChatMessageInput = document.getElementById('staffChatMessageInput');
    const staffSendMsgBtn = document.getElementById('staffSendMsgBtn');
    let currentChatRegNo = null;

    function getMessagesData() {
        const data = localStorage.getItem('messagesData');
        return data ? JSON.parse(data) : {};
    }

    function saveMessagesData(data) {
        localStorage.setItem('messagesData', JSON.stringify(data));
    }

    window.renderThreadList = function() {
        if (!staffThreadList) return;
        const msgData = getMessagesData();
        
        staffThreadList.innerHTML = '';
        
        students.forEach(s => {
            const threadItem = document.createElement('div');
            threadItem.className = 'thread-item' + (currentChatRegNo === s.regNo ? ' active' : '');
            
            let preview = 'No messages yet';
            if (msgData[s.regNo] && msgData[s.regNo].length > 0) {
                const lastMsg = msgData[s.regNo][msgData[s.regNo].length - 1];
                preview = (lastMsg.sender === 'Staff' ? 'You: ' : '') + lastMsg.text;
            }
            
            threadItem.innerHTML = `
                <div class="thread-item-name">${s.firstName} ${s.lastName} (${s.regNo})</div>
                <div class="thread-item-preview">${preview}</div>
            `;
            
            threadItem.addEventListener('click', () => {
                currentChatRegNo = s.regNo;
                staffChatHeaderName.textContent = `${s.firstName} ${s.lastName} (${s.regNo})`;
                staffChatInputArea.style.display = 'flex';
                window.renderThreadList(); 
                renderChatMessages();
            });
            
            staffThreadList.appendChild(threadItem);
        });
    }

    function renderChatMessages() {
        if (!staffChatMessages || !currentChatRegNo) return;
        
        const msgData = getMessagesData();
        const history = msgData[currentChatRegNo] || [];
        
        staffChatMessages.innerHTML = '';
        if (history.length === 0) {
            staffChatMessages.innerHTML = '<div style="margin: auto; color: var(--text-secondary); text-align: center;">No messages yet. Send a message to start the conversation.</div>';
            return;
        }
        
        history.forEach(msg => {
            const isSentByStaff = msg.sender === 'Staff';
            const wrapper = document.createElement('div');
            wrapper.className = 'chat-bubble-wrapper ' + (isSentByStaff ? 'sent' : 'received');
            
            wrapper.innerHTML = `
                <div class="chat-bubble">${msg.text}</div>
                <div class="chat-timestamp ${isSentByStaff ? 'sent' : 'received'}">${msg.timestamp}</div>
            `;
            staffChatMessages.appendChild(wrapper);
        });
        
        staffChatMessages.scrollTop = staffChatMessages.scrollHeight;
    }

    if (staffSendMsgBtn) {
        staffSendMsgBtn.addEventListener('click', () => {
            const text = staffChatMessageInput.value.trim();
            if (!text || !currentChatRegNo) return;
            
            const msgData = getMessagesData();
            if (!msgData[currentChatRegNo]) {
                msgData[currentChatRegNo] = [];
            }
            
            msgData[currentChatRegNo].push({
                sender: 'Staff',
                text: text,
                timestamp: new Date().toLocaleString()
            });
            
            saveMessagesData(msgData);
            staffChatMessageInput.value = '';
            renderChatMessages();
            window.renderThreadList();
        });
        
        staffChatMessageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                staffSendMsgBtn.click();
            }
        });
    }

    loadStudents();
});
