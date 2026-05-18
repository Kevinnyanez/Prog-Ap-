package com.example.demo.mapper;

import com.example.demo.dto.StudentRequest;
import com.example.demo.dto.StudentResponse;
import com.example.demo.entity.Student;
import org.springframework.stereotype.Component;
import java.util.Collections;
import java.util.stream.Collectors;

@Component
public class StudentMapper {

    private final CourseMapper courseMapper;

    public StudentMapper(CourseMapper courseMapper) {
        this.courseMapper = courseMapper;
    }

    public Student toEntity(StudentRequest request) {
        if (request == null) {
            return null;
        }
        return Student.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .build();
    }

    public StudentResponse toResponse(Student student) {
        if (student == null) {
            return null;
        }
        return StudentResponse.builder()
                .id(student.getId())
                .firstName(student.getFirstName())
                .lastName(student.getLastName())
                .email(student.getEmail())
                .courses(student.getCourses() == null ? Collections.emptySet() :
                        student.getCourses().stream()
                                .map(courseMapper::toResponse)
                                .collect(Collectors.toSet()))
                .build();
    }

    public void updateEntity(StudentRequest request, Student student) {
        if (request == null || student == null) {
            return;
        }
        student.setFirstName(request.getFirstName());
        student.setLastName(request.getLastName());
        student.setEmail(request.getEmail());
    }
}
