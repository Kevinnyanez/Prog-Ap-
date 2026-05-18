package com.example.demo.service;

import com.example.demo.dto.CourseRequest;
import com.example.demo.dto.CourseResponse;
import com.example.demo.entity.Course;
import com.example.demo.mapper.CourseMapper;
import com.example.demo.repository.CourseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private CourseMapper courseMapper;

    @InjectMocks
    private CourseService courseService;

    private Course course;
    private CourseRequest courseRequest;
    private CourseResponse courseResponse;

    @BeforeEach
    void setUp() {
        course = Course.builder()
                .id(1L)
                .name("Math 101")
                .description("Algebra")
                .credits(5)
                .build();

        courseRequest = CourseRequest.builder()
                .name("Math 101")
                .description("Algebra")
                .credits(5)
                .build();

        courseResponse = CourseResponse.builder()
                .id(1L)
                .name("Math 101")
                .description("Algebra")
                .credits(5)
                .build();
    }

    @Test
    void getCourseById_WhenCourseExists_ShouldReturnCourseResponse() {
        // Arrange
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(courseMapper.toResponse(course)).thenReturn(courseResponse);

        // Act
        CourseResponse result = courseService.getCourseById(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("Math 101", result.getName());
        verify(courseRepository, times(1)).findById(1L);
    }

    @Test
    void getCourseById_WhenCourseDoesNotExist_ShouldThrowRuntimeException() {
        // Arrange
        when(courseRepository.findById(99L)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            courseService.getCourseById(99L);
        });

        assertEquals("Course not found with id: 99", exception.getMessage());
        verify(courseRepository, times(1)).findById(99L);
    }
}
