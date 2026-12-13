
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink  } from '@angular/router';
import { RouterModule } from '@angular/router';

interface Student {
  id: number;
  name: string;
  className: string;
  attendance: number;
  status: 'Present' | 'Absent' | 'Late';
  initials: string;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  // School information
  schoolName = 'Bright Future Academy';
  pageTitle = 'Dashboard';
  currentDate = new Date();

  // Dashboard statistics
  studentCount = 1250;
  teacherCount = 85;
  totalClasses = 32;
  attendancePercentage = 94.5;


academicYear = '2026-2027';
totalFees = 60000;
paidFees = 35000;
pendingFees = 25000;
feePaymentDate = new Date(2026, 11, 10);

studentsWithoutAttendance = 3;


  // Search and filter properties
  searchText = '';
  selectedStatus = 'All';

  // Sample student data
  students: Student[] = [
    {
      id: 101,
      name: 'Rahul Sharma',
      className: '10th - A',
      attendance: 96,
      status: 'Present',
      initials: 'RS',
      color: 'blue'
    },
    {
      id: 102,
      name: 'Priya Patil',
      className: '9th - B',
      attendance: 92,
      status: 'Present',
      initials: 'PP',
      color: 'purple'
    },
    {
      id: 103,
      name: 'Amit Verma',
      className: '10th - A',
      attendance: 78,
      status: 'Absent',
      initials: 'AV',
      color: 'orange'
    },
    {
      id: 104,
      name: 'Sneha Kulkarni',
      className: '8th - C',
      attendance: 98,
      status: 'Present',
      initials: 'SK',
      color: 'green'
    },
    {
      id: 105,
      name: 'Rohan Deshmukh',
      className: '9th - A',
      attendance: 85,
      status: 'Late',
      initials: 'RD',
      color: 'pink'
    }
  ];

  // Event binding: update the selected filter
  filterStudents(status: string): void {
    this.selectedStatus = status;
  }

  // Two-way binding + property-based filtering
  get filteredStudents(): Student[] {
    return this.students.filter(student => {

      const matchesSearch =
        student.name.toLowerCase()
          .includes(this.searchText.toLowerCase()) ||
        student.id.toString().includes(this.searchText);

      const matchesStatus =
        this.selectedStatus === 'All' ||
        student.status === this.selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }

  // Event binding: clear search
  clearSearch(): void {
    this.searchText = '';
  }

  // Event binding: example action
  viewStudent(student: Student): void {
    alert(
      `Student: ${student.name}\n` +
      `Student ID: ${student.id}\n` +
      `Class: ${student.className}`
    );
  }
}
