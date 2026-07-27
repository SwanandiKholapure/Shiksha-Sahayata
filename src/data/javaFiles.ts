import { JavaFile } from "../types";

export const JAVA_PROJECT_FILES: JavaFile[] = [
  {
    path: "pom.xml",
    name: "pom.xml",
    category: "properties",
    content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.4</version>
        <relativePath/> <!-- lookup parent from repository -->
    </parent>
    <groupId>com.shiksha</groupId>
    <artifactId>sahayata</artifactId>
    <version>1.0.0</version>
    <name>sahayata</name>
    <description>Shiksha Sahayata - Child Education Support System</description>
    <properties>
        <java.version>21</java.version>
    </properties>
    <dependencies>
        <!-- Spring Boot Starters -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-thymeleaf</artifactId>
        </dependency>
        <dependency>
            <groupId>org.thymeleaf.extras</groupId>
            <artifactId>thymeleaf-extras-springsecurity6</artifactId>
        </dependency>

        <!-- MySQL Connector -->
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- Lombok for cleaner boilerplates -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>

        <!-- Validation API -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <!-- Spring Boot Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>`
  },
  {
    path: "src/main/resources/application.properties",
    name: "application.properties",
    category: "properties",
    content: `# Database Configuration (MySQL)
spring.datasource.url=jdbc:mysql://localhost:3306/shiksha_sahayata_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root1234
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# Hibernate / JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# Thymeleaf Cache (disable for development)
spring.thymeleaf.cache=false

# Logging levels
logging.level.org.springframework.security=INFO
logging.level.org.hibernate.SQL=DEBUG`
  },
  {
    path: "src/main/resources/schema.sql",
    name: "schema.sql",
    category: "properties",
    content: `-- Shiksha Sahayata Database Schema Creation
CREATE DATABASE IF NOT EXISTS shiksha_sahayata_db;
USE shiksha_sahayata_db;

-- 1. Student Table
CREATE TABLE IF NOT EXISTS student (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(10) NOT NULL,
    class_name VARCHAR(50) NOT NULL,
    school_name VARCHAR(150) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending',
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Sponsor Table
CREATE TABLE IF NOT EXISTS sponsor (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    profession VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    student_id BIGINT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES student(id) ON DELETE SET NULL
);

-- 3. SponsorshipRequest Table
CREATE TABLE IF NOT EXISTS sponsorship_request (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    sponsor_id BIGINT NOT NULL,
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'Pending',
    FOREIGN KEY (student_id) REFERENCES student(id) ON DELETE CASCADE,
    FOREIGN KEY (sponsor_id) REFERENCES sponsor(id) ON DELETE CASCADE
);

-- 4. Contact Table
CREATE TABLE IF NOT EXISTS contact (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/entity/Student.java",
    name: "Student.java",
    category: "entity",
    content: `package com.shiksha.sahayata.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100)
    @Column(name = "full_name")
    private String fullName;

    @NotNull(message = "Age is required")
    @Min(value = 4, message = "Age must be at least 4")
    @Max(value = 25, message = "Age must be under 25")
    private Integer age;

    @NotBlank(message = "Gender is required")
    private String gender;

    @NotBlank(message = "Class name is required")
    @Column(name = "class_name")
    private String className;

    @NotBlank(message = "School name is required")
    @Column(name = "school_name")
    private String schoolName;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be a valid 10-digit number")
    @Column(unique = true)
    private String phone;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Column(unique = true)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "City is required")
    private String city;

    @Column(nullable = false)
    private String status = "Pending"; // Pending, Verified, Rejected, Sponsored

    @Column(name = "created_date", updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/entity/Sponsor.java",
    name: "Sponsor.java",
    category: "entity",
    content: `package com.shiksha.sahayata.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sponsor")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sponsor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100)
    @Column(name = "full_name")
    private String fullName;

    @NotBlank(message = "Profession is required")
    private String profession;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be a valid 10-digit number")
    @Column(unique = true)
    private String phone;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Column(unique = true)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "City is required")
    private String city;

    @Column(name = "student_id")
    private Long studentId; // NULL initially, updated when request approved

    @Column(name = "created_date", updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/entity/SponsorshipRequest.java",
    name: "SponsorshipRequest.java",
    category: "entity",
    content: `package com.shiksha.sahayata.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sponsorship_request")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SponsorshipRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "sponsor_id", nullable = false)
    private Long sponsorId;

    @Column(name = "request_date", updatable = false)
    private LocalDateTime requestDate = LocalDateTime.now();

    @Column(nullable = false)
    private String status = "Pending"; // Pending, Approved, Rejected
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/entity/Contact.java",
    name: "Contact.java",
    category: "entity",
    content: `package com.shiksha.sahayata.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "contact")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Message is required")
    @Size(max = 1000)
    private String message;

    @Column(name = "created_date", updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/repository/StudentRepository.java",
    name: "StudentRepository.java",
    category: "repository",
    content: `package com.shiksha.sahayata.repository;

import com.shiksha.sahayata.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);
    Optional<Student> findByPhone(String phone);
    List<Student> findByStatus(String status);
    List<Student> findByCityContainingIgnoreCaseOrSchoolNameContainingIgnoreCase(String city, String schoolName);
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/repository/SponsorRepository.java",
    name: "SponsorRepository.java",
    category: "repository",
    content: `package com.shiksha.sahayata.repository;

import com.shiksha.sahayata.entity.Sponsor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface SponsorRepository extends JpaRepository<Sponsor, Long> {
    Optional<Sponsor> findByEmail(String email);
    Optional<Sponsor> findByPhone(String phone);
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/repository/SponsorshipRequestRepository.java",
    name: "SponsorshipRequestRepository.java",
    category: "repository",
    content: `package com.shiksha.sahayata.repository;

import com.shiksha.sahayata.entity.SponsorshipRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SponsorshipRequestRepository extends JpaRepository<SponsorshipRequest, Long> {
    List<SponsorshipRequest> findByStudentId(Long studentId);
    List<SponsorshipRequest> findBySponsorId(Long sponsorId);
    List<SponsorshipRequest> findByStatus(String status);
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/service/StudentService.java",
    name: "StudentService.java",
    category: "service",
    content: `package com.shiksha.sahayata.service;

import com.shiksha.sahayata.entity.Student;
import java.util.List;

public interface StudentService {
    Student registerStudent(Student student);
    Student loginStudent(String email, String password);
    Student updateProfile(Long id, Student studentDetails);
    Student getStudentById(Long id);
    List<Student> getAllStudents();
    List<Student> getStudentsByStatus(String status);
    void updateStatus(Long id, String status);
    void deleteStudent(Long id);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/service/impl/StudentServiceImpl.java",
    name: "StudentServiceImpl.java",
    category: "serviceimpl",
    content: `package com.shiksha.sahayata.service.impl;

import com.shiksha.sahayata.entity.Student;
import com.shiksha.sahayata.repository.StudentRepository;
import com.shiksha.sahayata.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StudentServiceImpl implements StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public Student registerStudent(Student student) {
        if (existsByEmail(student.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        if (existsByPhone(student.getPhone())) {
            throw new RuntimeException("Phone already registered");
        }
        student.setPassword(passwordEncoder.encode(student.getPassword()));
        student.setStatus("Pending");
        return studentRepository.save(student);
    }

    @Override
    public Student loginStudent(String email, String password) {
        Student student = studentRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Student not found with email: " + email));
        if (!passwordEncoder.matches(password, student.getPassword())) {
            throw new RuntimeException("Invalid Password");
        }
        return student;
    }

    @Override
    public Student updateProfile(Long id, Student studentDetails) {
        Student student = getStudentById(id);
        student.setFullName(studentDetails.getFullName());
        student.setAge(studentDetails.getAge());
        student.setGender(studentDetails.getGender());
        student.setClassName(studentDetails.getClassName());
        student.setSchoolName(studentDetails.getSchoolName());
        student.setPhone(studentDetails.getPhone());
        student.setAddress(studentDetails.getAddress());
        student.setCity(studentDetails.getCity());
        return studentRepository.save(student);
    }

    @Override
    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Student not found with ID: " + id));
    }

    @Override
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Override
    public List<Student> getStudentsByStatus(String status) {
        return studentRepository.findByStatus(status);
    }

    @Override
    public void updateStatus(Long id, String status) {
        Student student = getStudentById(id);
        student.setStatus(status);
        studentRepository.save(student);
    }

    @Override
    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }

    @Override
    public boolean existsByEmail(String email) {
        return studentRepository.findByEmail(email).isPresent();
    }

    @Override
    public boolean existsByPhone(String phone) {
        return studentRepository.findByPhone(phone).isPresent();
    }
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/config/SecurityConfig.java",
    name: "SecurityConfig.java",
    category: "config",
    content: `package com.shiksha.sahayata.config;

import com.shiksha.sahayata.security.CustomUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;

    public SecurityConfig(CustomUserDetailsService userDetailsService) {
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/about", "/contact", "/register/**", "/login/**", "/css/**", "/js/**", "/images/**").permitAll()
                .requestMatchers("/admin/**").hasRole("ADMIN")
                .requestMatchers("/student/**").hasRole("STUDENT")
                .requestMatchers("/sponsor/**").hasRole("SPONSOR")
                .anyRequest().authenticated()
            )
            .formLogin(form -> form
                .loginPage("/login")
                .loginProcessingUrl("/perform_login")
                .defaultSuccessUrl("/default")
                .failureUrl("/login?error=true")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/perform_logout")
                .logoutSuccessUrl("/login?logout=true")
                .deleteCookies("JSESSIONID")
                .permitAll()
            )
            .exceptionHandling(ex -> ex
                .accessDeniedPage("/403")
            );

        return http.build();
    }
}`
  },
  {
    path: "src/main/java/com/shiksha/sahayata/controller/AdminController.java",
    name: "AdminController.java",
    category: "controller",
    content: `package com.shiksha.sahayata.controller;

import com.shiksha.sahayata.entity.Sponsor;
import com.shiksha.sahayata.entity.Student;
import com.shiksha.sahayata.entity.SponsorshipRequest;
import com.shiksha.sahayata.service.StudentService;
import com.shiksha.sahayata.service.SponsorService;
import com.shiksha.sahayata.service.SponsorshipRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private StudentService studentService;

    @Autowired
    private SponsorService sponsorService;

    @Autowired
    private SponsorshipRequestService requestService;

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        model.addAttribute("totalStudents", studentService.getAllStudents().size());
        model.addAttribute("totalSponsors", sponsorService.getAllSponsors().size());
        model.addAttribute("pendingStudents", studentService.getStudentsByStatus("Pending").size());
        model.addAttribute("pendingRequests", requestService.getRequestsByStatus("Pending").size());
        model.addAttribute("approvedRequests", requestService.getRequestsByStatus("Approved").size());
        
        model.addAttribute("studentsList", studentService.getAllStudents());
        model.addAttribute("sponsorsList", sponsorService.getAllSponsors());
        model.addAttribute("requestsList", requestService.getAllRequests());
        return "admin/dashboard";
    }

    @PostMapping("/student/approve/{id}")
    public String approveStudent(@PathVariable Long id) {
        studentService.updateStatus(id, "Verified");
        return "redirect:/admin/dashboard";
    }

    @PostMapping("/student/reject/{id}")
    public String rejectStudent(@PathVariable Long id) {
        studentService.updateStatus(id, "Rejected");
        return "redirect:/admin/dashboard";
    }

    @GetMapping("/student/delete/{id}")
    public String deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return "redirect:/admin/dashboard";
    }

    @PostMapping("/request/approve/{id}")
    public String approveRequest(@PathVariable Long id) {
        SponsorshipRequest request = requestService.getRequestById(id);
        requestService.updateStatus(id, "Approved");
        
        // Update Student status to Sponsored
        studentService.updateStatus(request.getStudentId(), "Sponsored");
        
        // Link Student to Sponsor
        sponsorService.linkStudentToSponsor(request.getSponsorId(), request.getStudentId());
        
        return "redirect:/admin/dashboard";
    }

    @PostMapping("/request/reject/{id}")
    public String rejectRequest(@PathVariable Long id) {
        requestService.updateStatus(id, "Rejected");
        return "redirect:/admin/dashboard";
    }
}`
  }
];
