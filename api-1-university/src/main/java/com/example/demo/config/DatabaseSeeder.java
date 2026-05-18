package com.example.demo.config;

import com.example.demo.entity.Course;
import com.example.demo.entity.Student;
import com.example.demo.entity.User;
import com.example.demo.repository.CourseRepository;
import com.example.demo.repository.StudentRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        seedUsers();
        seedCoursesAndStudents();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            // Seed Admin User
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .role("ROLE_ADMIN")
                    .build();
            userRepository.save(admin);

            // Seed Regular User
            User user = User.builder()
                    .username("user")
                    .password(passwordEncoder.encode("user123"))
                    .role("ROLE_USER")
                    .build();
            userRepository.save(user);

            System.out.println(">>> Database Seeded: 2 Users created (admin/admin123 and user/user123)");
        }
    }

    private void seedCoursesAndStudents() {
        if (courseRepository.count() == 0 && studentRepository.count() == 0) {
            // Create Courses
            Course math = Course.builder()
                    .name("Math 101")
                    .description("Basic Calculus and Algebra")
                    .credits(5)
                    .build();

            Course java = Course.builder()
                    .name("Introduction to Java")
                    .description("Learn Object-Oriented Programming with Java 17")
                    .credits(4)
                    .build();

            Course db = Course.builder()
                    .name("Database Systems")
                    .description("Relational databases, SQL, and database normalization principles")
                    .credits(6)
                    .build();

            courseRepository.save(math);
            courseRepository.save(java);
            courseRepository.save(db);

            // Create Students
            Student john = Student.builder()
                    .firstName("John")
                    .lastName("Doe")
                    .email("john.doe@example.com")
                    .build();

            Student jane = Student.builder()
                    .firstName("Jane")
                    .lastName("Smith")
                    .email("jane.smith@example.com")
                    .build();

            Student alex = Student.builder()
                    .firstName("Alex")
                    .lastName("Johnson")
                    .email("alex.j@example.com")
                    .build();

            // Enrollments
            john.enrollInCourse(math);
            john.enrollInCourse(db);

            jane.enrollInCourse(java);
            jane.enrollInCourse(db);

            alex.enrollInCourse(math);
            alex.enrollInCourse(java);

            studentRepository.save(john);
            studentRepository.save(jane);
            studentRepository.save(alex);

            System.out.println(">>> Database Seeded: 3 Courses and 3 Students created with enrollments.");
        }
    }
}
