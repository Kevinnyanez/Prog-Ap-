package com.example.demo.mapper;

import com.example.demo.dto.CourseRequest;
import com.example.demo.dto.CourseResponse;
import com.example.demo.entity.Course;
import org.springframework.stereotype.Component;

@Component
public class CourseMapper {

    public Course toEntity(CourseRequest request) {
        if (request == null) {
            return null;
        }
        return Course.builder()
                .name(request.getName())
                .description(request.getDescription())
                .credits(request.getCredits())
                .build();
    }

    public CourseResponse toResponse(Course course) {
        if (course == null) {
            return null;
        }
        return CourseResponse.builder()
                .id(course.getId())
                .name(course.getName())
                .description(course.getDescription())
                .credits(course.getCredits())
                .build();
    }

    public void updateEntity(CourseRequest request, Course course) {
        if (request == null || course == null) {
            return;
        }
        course.setName(request.getName());
        course.setDescription(request.getDescription());
        course.setCredits(request.getCredits());
    }
}
