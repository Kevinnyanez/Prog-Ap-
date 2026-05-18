package com.example.demo.controller;

import com.example.demo.dto.CourseRequest;
import com.example.demo.dto.CourseResponse;
import com.example.demo.security.CustomUserDetailsService;
import com.example.demo.security.JwtService;
import com.example.demo.service.CourseService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Collections;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CourseController.class)
public class CourseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CourseService courseService;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    private CourseResponse courseResponse;
    private CourseRequest courseRequest;

    @BeforeEach
    void setUp() {
        courseResponse = CourseResponse.builder()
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
    }

    @Test
    @WithMockUser(username = "user", roles = {"USER"})
    void getAllCourses_WhenAuthenticated_ShouldReturnList() throws Exception {
        // Arrange
        when(courseService.getAllCourses()).thenReturn(Collections.singletonList(courseResponse));

        // Act & Assert
        mockMvc.perform(get("/api-1/courses")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1L))
                .andExpect(jsonPath("$[0].name").value("Math 101"))
                .andExpect(jsonPath("$[0].credits").value(5));
    }

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    void createCourse_WhenAuthenticatedAdmin_ShouldReturnCreated() throws Exception {
        // Arrange
        when(courseService.createCourse(any(CourseRequest.class))).thenReturn(courseResponse);

        // Act & Assert
        mockMvc.perform(post("/api-1/courses")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(courseRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.name").value("Math 101"));
    }
}
