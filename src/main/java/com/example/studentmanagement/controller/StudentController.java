package com.example.studentmanagement.controller;

import com.example.studentmanagement.model.Student;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private List<Student> students = new ArrayList<>();

    public StudentController() {
        students.add(new Student("1013", "Madhesh", "M", "computer", "555555555", 8.60, "2005-03-23"));
        students.add(new Student("4507", "manju", "nathen", "computer", "123456789", 9.50, "2005-12-03"));
        students.add(new Student("9377", "manish", "madhavan", "computer", "444444444", 8.60, "2005-11-03"));
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return students;
    }

    @PostMapping
    public Student addStudent(@RequestBody Student student) {
        students.add(student);
        return student;
    }

    @PutMapping("/{regNo}")
    public Student updateStudent(@PathVariable String regNo, @RequestBody Student updatedStudent) {
        for (int i = 0; i < students.size(); i++) {
            if (students.get(i).getRegNo().equals(regNo)) {
                students.set(i, updatedStudent);
                return updatedStudent;
            }
        }
        return null;
    }

    @DeleteMapping("/{regNo}")
    public void deleteStudent(@PathVariable String regNo) {
        students.removeIf(s -> s.getRegNo().equals(regNo));
    }
}
