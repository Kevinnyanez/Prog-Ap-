package com.example.demo.repository;

import com.example.demo.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    @Query("SELECT c FROM Course c WHERE c.credits >= :minCredits")
    List<Course> findCoursesWithMinCredits(@Param("minCredits") Integer minCredits);

    List<Course> findByNameContainingIgnoreCase(String name);
}
