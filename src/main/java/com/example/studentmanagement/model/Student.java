package com.example.studentmanagement.model;

public class Student {
    private String regNo;
    private String firstName;
    private String lastName;
    private String major;
    private String phone;
    private double gpa;
    private String dob;

    public Student(String regNo, String firstName, String lastName, String major, String phone, double gpa, String dob) {
        this.regNo = regNo;
        this.firstName = firstName;
        this.lastName = lastName;
        this.major = major;
        this.phone = phone;
        this.gpa = gpa;
        this.dob = dob;
    }

    public String getRegNo() { return regNo; }
    public void setRegNo(String regNo) { this.regNo = regNo; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getMajor() { return major; }
    public void setMajor(String major) { this.major = major; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public double getGpa() { return gpa; }
    public void setGpa(double gpa) { this.gpa = gpa; }

    public String getDob() { return dob; }
    public void setDob(String dob) { this.dob = dob; }
}
