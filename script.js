// Student Performance Analytics System
// Data storage
let students = JSON.parse(localStorage.getItem('students')) || [];
let performanceData = JSON.parse(localStorage.getItem('performanceData')) || [];

// DOM Elements
const adminBtn = document.getElementById('adminBtn');
const studentBtn = document.getElementById('studentBtn');
const adminSection = document.getElementById('adminSection');
const studentSection = document.getElementById('studentSection');
const addStudentForm = document.getElementById('addStudentForm');
const addPerformanceForm = document.getElementById('addPerformanceForm');
const studentSelect = document.getElementById('studentSelect');
const studentDashboard = document.getElementById('studentDashboard');
const currentStudentName = document.getElementById('currentStudentName');
const currentStudentId = document.getElementById('currentStudentId');
const avgGrade = document.getElementById('avgGrade');
const highestSubject = document.getElementById('highestSubject');
const lowestSubject = document.getElementById('lowestSubject');
const subjectPerformance = document.getElementById('subjectPerformance');
const recommendationList = document.getElementById('recommendationList');
const selectStudent = document.getElementById('selectStudent');
const reportStudentFilter = document.getElementById('reportStudentFilter');
const reportSubjectFilter = document.getElementById('reportSubjectFilter');
const reportsContainer = document.getElementById('reportsContainer');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

// Initialize the application
function initializeApp() {
    updateStudentDropdowns();
    renderReports();
}

// Set up event listeners
function setupEventListeners() {
    // Navigation buttons
    adminBtn.addEventListener('click', switchToAdminView);
    studentBtn.addEventListener('click', switchToStudentView);
    
    // Form submissions
    addStudentForm.addEventListener('submit', addStudent);
    addPerformanceForm.addEventListener('submit', addPerformanceData);
    
    // Student selection
    studentSelect.addEventListener('change', showStudentDashboard);
    
    // Report filters
    reportStudentFilter.addEventListener('change', renderReports);
    reportSubjectFilter.addEventListener('change', renderReports);
}

// Switch to Admin View
function switchToAdminView() {
    adminSection.classList.add('active');
    studentSection.classList.remove('active');
    adminBtn.classList.add('active');
    studentBtn.classList.remove('active');
}

// Switch to Student View
function switchToStudentView() {
    adminSection.classList.remove('active');
    studentSection.classList.add('active');
    studentBtn.classList.add('active');
    adminBtn.classList.remove('active');
}

// Add a new student
function addStudent(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('studentName');
    const idInput = document.getElementById('studentId');
    
    const name = nameInput.value.trim();
    const id = idInput.value.trim();
    
    if (!name || !id) {
        alert('Please enter both name and ID');
        return;
    }
    
    // Check if student ID already exists
    if (students.some(student => student.id === id)) {
        alert('Student ID already exists');
        return;
    }
    
    const newStudent = {
        id: id,
        name: name
    };
    
    students.push(newStudent);
    saveStudents();
    updateStudentDropdowns();
    
    // Reset form
    nameInput.value = '';
    idInput.value = '';
    
    alert('Student added successfully!');
}

// Add performance data
function addPerformanceData(e) {
    e.preventDefault();
    
    const studentId = document.getElementById('selectStudent').value;
    const subject = document.getElementById('subject').value;
    const grade = document.getElementById('grade').value;
    const date = document.getElementById('date').value;
    
    if (!studentId || !subject || !grade || !date) {
        alert('Please fill in all fields');
        return;
    }
    
    const newPerformance = {
        id: generateId(),
        studentId: studentId,
        subject: subject,
        grade: parseFloat(grade),
        date: date
    };
    
    performanceData.push(newPerformance);
    savePerformanceData();
    renderReports();
    
    // Reset form
    document.getElementById('selectStudent').value = '';
    document.getElementById('subject').value = 'Math';
    document.getElementById('grade').value = '';
    document.getElementById('date').value = '';
    
    alert('Performance data added successfully!');
}

// Generate a unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Update student dropdowns
function updateStudentDropdowns() {
    // Clear existing options except the first one
    selectStudent.innerHTML = '<option value="">-- Select Student --</option>';
    studentSelect.innerHTML = '<option value="">-- Select Your Name --</option>';
    reportStudentFilter.innerHTML = '<option value="all">All Students</option>';
    
    // Add students to dropdowns
    students.forEach(student => {
        const option1 = document.createElement('option');
        option1.value = student.id;
        option1.textContent = student.name;
        selectStudent.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = student.id;
        option2.textContent = student.name;
        studentSelect.appendChild(option2);
        
        const option3 = document.createElement('option');
        option3.value = student.id;
        option3.textContent = student.name;
        reportStudentFilter.appendChild(option3);
    });
}

// Show student dashboard
function showStudentDashboard() {
    const selectedStudentId = studentSelect.value;
    
    if (!selectedStudentId) {
        studentDashboard.classList.add('hidden');
        return;
    }
    
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;
    
    // Update student info
    currentStudentName.textContent = student.name;
    currentStudentId.textContent = student.id;
    
    // Calculate and display performance data
    const studentPerformance = performanceData.filter(p => p.studentId === selectedStudentId);
    
    // Calculate average grade
    if (studentPerformance.length > 0) {
        const totalGrade = studentPerformance.reduce((sum, perf) => sum + perf.grade, 0);
        const avg = (totalGrade / studentPerformance.length).toFixed(2);
        avgGrade.textContent = `${avg}%`;
        
        // Find highest and lowest subjects
        const subjectGrades = {};
        studentPerformance.forEach(perf => {
            if (!subjectGrades[perf.subject]) {
                subjectGrades[perf.subject] = [];
            }
            subjectGrades[perf.subject].push(perf.grade);
        });
        
        let highest = { subject: '', grade: 0 };
        let lowest = { subject: '', grade: 100 };
        
        for (const subject in subjectGrades) {
            const avgSubjectGrade = subjectGrades[subject].reduce((sum, grade) => sum + grade, 0) / subjectGrades[subject].length;
            
            if (avgSubjectGrade > highest.grade) {
                highest = { subject: subject, grade: avgSubjectGrade };
            }
            
            if (avgSubjectGrade < lowest.grade) {
                lowest = { subject: subject, grade: avgSubjectGrade };
            }
        }
        
        highestSubject.textContent = highest.subject || 'N/A';
        lowestSubject.textContent = lowest.subject || 'N/A';
        
        // Display subject performance
        displaySubjectPerformance(studentPerformance);
        
        // Generate recommendations
        generateRecommendations(subjectGrades);
        
        // Render visualizations
        renderProgressChart(selectedStudentId);
        
        // Render subject comparison chart
        const subjectComparisonChart = renderSubjectComparison(selectedStudentId);
        if (subjectComparisonChart) {
            const subjectComparisonContainer = document.createElement('div');
            subjectComparisonContainer.id = 'subjectComparisonChart';
            subjectComparisonContainer.innerHTML = '<h4>Subject Performance Comparison</h4>';
            subjectComparisonContainer.appendChild(subjectComparisonChart);
            
            // Insert after the subject performance section
            const performanceDetails = document.querySelector('.performance-details');
            performanceDetails.parentNode.insertBefore(subjectComparisonContainer, performanceDetails.nextSibling);
        }
    } else {
        avgGrade.textContent = '--';
        highestSubject.textContent = 'No data';
        lowestSubject.textContent = 'No data';
        subjectPerformance.innerHTML = '<p>No performance data available</p>';
        recommendationList.innerHTML = '<li>No data available for recommendations</li>';
        
        // Clear visualizations
        document.getElementById('progressChart').innerHTML = '<p>No data available for progress chart</p>';
        
        // Remove subject comparison chart if it exists
        const existingChart = document.getElementById('subjectComparisonChart');
        if (existingChart) {
            existingChart.remove();
        }
    }
    
    studentDashboard.classList.remove('hidden');
}

// Display subject performance
function displaySubjectPerformance(studentPerformance) {
    const subjectGrades = {};
    
    studentPerformance.forEach(perf => {
        if (!subjectGrades[perf.subject]) {
            subjectGrades[perf.subject] = [];
        }
        subjectGrades[perf.subject].push(perf.grade);
    });
    
    subjectPerformance.innerHTML = '';
    
    for (const subject in subjectGrades) {
        const grades = subjectGrades[subject];
        const avgGrade = (grades.reduce((sum, grade) => sum + grade, 0) / grades.length).toFixed(2);
        
        const subjectDiv = document.createElement('div');
        subjectDiv.className = 'subject-performance';
        subjectDiv.innerHTML = `
            <span class="subject-name">${subject}</span>
            <span class="subject-grade">${avgGrade}% (n=${grades.length})</span>
        `;
        
        subjectPerformance.appendChild(subjectDiv);
    }
}

// Generate recommendations
function generateRecommendations(subjectGrades) {
    recommendationList.innerHTML = '';
    
    // Find subjects with lowest average grades
    let lowestSubject = { subject: '', grade: 100 };
    
    for (const subject in subjectGrades) {
        const avgGrade = subjectGrades[subject].reduce((sum, grade) => sum + grade, 0) / subjectGrades[subject].length;
        
        if (avgGrade < lowestSubject.grade) {
            lowestSubject = { subject: subject, grade: avgGrade };
        }
    }
    
    // Add recommendations based on performance
    if (lowestSubject.grade < 70) {
        const li = document.createElement('li');
        li.textContent = `Focus on improving your performance in ${lowestSubject.subject}. Consider additional practice and seeking help from teachers.`;
        recommendationList.appendChild(li);
    }
    
    if (Object.keys(subjectGrades).length > 0) {
        const li2 = document.createElement('li');
        li2.textContent = 'Continue to maintain your strong performance in subjects where you excel.';
        recommendationList.appendChild(li2);
    }
    
    // Check for inconsistent performance
    const allGrades = [];
    for (const subject in subjectGrades) {
        subjectGrades[subject].forEach(grade => allGrades.push(grade));
    }
    
    if (allGrades.length > 1) {
        const maxGrade = Math.max(...allGrades);
        const minGrade = Math.min(...allGrades);
        
        if (maxGrade - minGrade > 30) {
            const li3 = document.createElement('li');
            li3.textContent = 'There is a significant variation in your grades across different assessments. Try to maintain consistency in your performance.';
            recommendationList.appendChild(li3);
        }
    }
    
    // If no recommendations were added
    if (recommendationList.children.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Great job! Your performance is consistently good across all subjects.';
        recommendationList.appendChild(li);
    }
}

// Render progress chart
function renderProgressChart(studentId) {
    const studentPerformance = performanceData
        .filter(p => p.studentId === studentId)
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (studentPerformance.length === 0) {
        document.getElementById('progressChart').innerHTML = '<p>No data available for progress chart</p>';
        return;
    }
    
    // Group performance data by date to handle multiple subjects on the same date
    const groupedByDate = {};
    studentPerformance.forEach(perf => {
        if (!groupedByDate[perf.date]) {
            groupedByDate[perf.date] = [];
        }
        groupedByDate[perf.date].push(perf.grade);
    });
    
    // Calculate average grade for each date
    const dateGrades = [];
    for (const date in groupedByDate) {
        const avgGrade = groupedByDate[date].reduce((sum, grade) => sum + grade, 0) / groupedByDate[date].length;
        dateGrades.push({ date: date, avgGrade: avgGrade });
    }
    
    // Sort by date
    dateGrades.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Find min and max grades for scaling
    const grades = dateGrades.map(item => item.avgGrade);
    const minGrade = Math.min(...grades);
    const maxGrade = Math.max(...grades);
    const range = maxGrade - minGrade || 10; // Prevent division by zero
    
    // Create chart container
    const chartContainer = document.getElementById('progressChart');
    chartContainer.innerHTML = '<div class="progress-chart"></div>';
    const chart = chartContainer.querySelector('.progress-chart');
    
    // Add bars to the chart
    dateGrades.forEach(item => {
        const barHeight = 10 + ((item.avgGrade - minGrade) / range) * 80; // Scale to 10-90% of container height
        
        const barWrapper = document.createElement('div');
        barWrapper.style.position = 'relative';
        barWrapper.style.flex = '1';
        barWrapper.style.display = 'flex';
        barWrapper.style.flexDirection = 'column';
        barWrapper.style.alignItems = 'center';
        
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.style.height = `${barHeight}%`;
        bar.style.backgroundColor = '#4299e1';
        bar.style.borderRadius = '4px 4px 0 0';
        
        const valueLabel = document.createElement('div');
        valueLabel.className = 'chart-bar-value';
        valueLabel.textContent = `${item.avgGrade.toFixed(1)}%`;
        
        const dateLabel = document.createElement('div');
        dateLabel.className = 'chart-bar-label';
        dateLabel.textContent = formatDate(item.date);
        
        bar.appendChild(valueLabel);
        barWrapper.appendChild(bar);
        barWrapper.appendChild(dateLabel);
        chart.appendChild(barWrapper);
    });
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Render subject comparison chart
function renderSubjectComparison(studentId) {
    const studentPerformance = performanceData.filter(p => p.studentId === studentId);
    
    if (studentPerformance.length === 0) return;
    
    // Calculate average grade per subject
    const subjectGrades = {};
    studentPerformance.forEach(perf => {
        if (!subjectGrades[perf.subject]) {
            subjectGrades[perf.subject] = { total: 0, count: 0 };
        }
        subjectGrades[perf.subject].total += perf.grade;
        subjectGrades[perf.subject].count++;
    });
    
    // Calculate averages
    const subjects = Object.keys(subjectGrades);
    const averages = subjects.map(subject => {
        return subjectGrades[subject].total / subjectGrades[subject].count;
    });
    
    // Find min and max for scaling
    const minAvg = Math.min(...averages);
    const maxAvg = Math.max(...averages);
    const range = maxAvg - minAvg || 10;
    
    // Create a horizontal bar chart
    const chartContainer = document.createElement('div');
    chartContainer.style.marginTop = '20px';
    chartContainer.style.padding = '10px';
    
    subjects.forEach((subject, index) => {
        const barContainer = document.createElement('div');
        barContainer.style.marginBottom = '10px';
        barContainer.style.display = 'flex';
        barContainer.style.alignItems = 'center';
        
        const label = document.createElement('div');
        label.textContent = subject;
        label.style.width = '80px';
        label.style.fontWeight = 'bold';
        
        const barWrapper = document.createElement('div');
        barWrapper.style.flex = '1';
        barWrapper.style.height = '20px';
        barWrapper.style.backgroundColor = '#e2e8f0';
        barWrapper.style.borderRadius = '10px';
        barWrapper.style.position = 'relative';
        barWrapper.style.margin = '0 10px';
        
        const bar = document.createElement('div');
        const barWidth = ((averages[index] - minAvg) / range) * 100;
        bar.style.width = `${barWidth}%`;
        bar.style.height = '100%';
        bar.style.backgroundColor = '#4299e1';
        bar.style.borderRadius = '10px';
        bar.style.position = 'relative';
        
        const valueLabel = document.createElement('span');
        valueLabel.textContent = `${averages[index].toFixed(1)}%`;
        valueLabel.style.position = 'absolute';
        valueLabel.style.right = '5px';
        valueLabel.style.top = '50%';
        valueLabel.style.transform = 'translateY(-50%)';
        valueLabel.style.color = 'white';
        valueLabel.style.fontSize = '0.8rem';
        valueLabel.style.fontWeight = 'bold';
        
        bar.appendChild(valueLabel);
        barWrapper.appendChild(bar);
        
        barContainer.appendChild(label);
        barContainer.appendChild(barWrapper);
        chartContainer.appendChild(barContainer);
    });
    
    return chartContainer;
}

// Render reports
function renderReports() {
    const studentFilter = reportStudentFilter.value;
    const subjectFilter = reportSubjectFilter.value;
    
    // Filter performance data
    let filteredData = performanceData;
    
    if (studentFilter !== 'all') {
        filteredData = filteredData.filter(p => p.studentId === studentFilter);
    }
    
    if (subjectFilter !== 'all') {
        filteredData = filteredData.filter(p => p.subject === subjectFilter);
    }
    
    reportsContainer.innerHTML = '';
    
    if (filteredData.length === 0) {
        reportsContainer.innerHTML = '<p>No performance data available for the selected filters.</p>';
        return;
    }
    
    // Group data by student
    const groupedByStudent = {};
    filteredData.forEach(perf => {
        if (!groupedByStudent[perf.studentId]) {
            groupedByStudent[perf.studentId] = [];
        }
        groupedByStudent[perf.studentId].push(perf);
    });
    
    // Generate report cards for each student
    for (const studentId in groupedByStudent) {
        const student = students.find(s => s.id === studentId);
        if (!student) continue;
        
        const studentData = groupedByStudent[studentId];
        const totalGrade = studentData.reduce((sum, perf) => sum + perf.grade, 0);
        const avgGrade = (totalGrade / studentData.length).toFixed(2);
        
        // Calculate subject averages
        const subjectAverages = {};
        studentData.forEach(perf => {
            if (!subjectAverages[perf.subject]) {
                subjectAverages[perf.subject] = { total: 0, count: 0 };
            }
            subjectAverages[perf.subject].total += perf.grade;
            subjectAverages[perf.subject].count++;
        });
        
        for (const subject in subjectAverages) {
            subjectAverages[subject].avg = (subjectAverages[subject].total / subjectAverages[subject].count).toFixed(2);
        }
        
        // Create report card
        const reportCard = document.createElement('div');
        reportCard.className = 'report-card';
        reportCard.innerHTML = `
            <h4>${student.name} (ID: ${student.id})</h4>
            <p><strong>Average Grade:</strong> ${avgGrade}%</p>
            <p><strong>Number of Assessments:</strong> ${studentData.length}</p>
            <div>
                <strong>Subject Performance:</strong>
                <ul>
                    ${Object.entries(subjectAverages).map(([subject, data]) => 
                        `<li>${subject}: ${data.avg}% (n=${data.count})</li>`
                    ).join('')}
                </ul>
            </div>
        `;
        
        reportsContainer.appendChild(reportCard);
    }
}

// Save students to localStorage
function saveStudents() {
    localStorage.setItem('students', JSON.stringify(students));
}

// Save performance data to localStorage
function savePerformanceData() {
    localStorage.setItem('performanceData', JSON.stringify(performanceData));
}