# Shiksha Sahayata - Standalone HTML/CSS/JS VS Code Template

This directory contains a complete, highly polished frontend written in **Plain HTML, CSS, and JavaScript** that mirrors the React frontend perfectly. It is optimized to be opened directly in **VS Code** and connected to your **Java / Spring Boot** backend and **MySQL database**.

## 📂 Directory Structure

```
shiksha-sahayata-frontend/
├── index.html     # High-fidelity page layouts, dashboards, and views
├── app.js         # Interactive single-page routing, state, and API integration
└── README.md      # This guide
```

---

## ⚡ How to Run on VS Code

1. **Install Live Server Extension**:
   - Open VS Code.
   - Go to Extensions (`Ctrl+Shift+X` or `Cmd+Shift+X`).
   - Search for **"Live Server"** (by Ritwick Dey) and click **Install**.

2. **Open the Folder**:
   - Go to `File` -> `Open Folder...` and select this `vscode-frontend` folder.

3. **Launch the Live Server**:
   - Right-click `index.html` in your Explorer panel and select **"Open with Live Server"**.
   - Alternatively, click the **"Go Live"** button in the bottom-right status bar of VS Code.
   - The app will automatically open in your browser at `http://127.0.0.1:5500/index.html`.

---

## ☕ Connecting to your Java Backend & MySQL

We have built helper functions in `app.js` inside the `ApiEngine` namespace to demonstrate how to load real data.

### 1. Spring Boot Rest Controller (`StudentController.java`)

Here is how you can write a Java REST controller to handle the student data from MySQL and return it to the HTML frontend:

```java
package com.shiksha.sahayata.controller;

import com.shiksha.sahayata.entity.Student;
import com.shiksha.sahayata.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://127.0.0.1:5500") // Allow VS Code Live Server requests
@RestController
@RequestMapping("/api/students")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    // Get all verified students
    @GetMapping
    public List<Student> getAllStudents() {
        return studentRepository.findByStatus("Verified");
    }

    // Get student by ID
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        return studentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
```

### 2. MySQL Database Properties (`application.properties`)

Configure your Spring Boot application to connect to your local MySQL database:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/shiksha_sahayata_db?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_mysql_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# Hibernate configurations to auto-create tables
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

### 3. Fetching Data in HTML/JS (`app.js`)

In `app.js`, look for the `ApiEngine` block. When your Spring Boot backend is running locally at `http://localhost:8080`, simply toggle the backend flag:
```javascript
const USE_MOCK_DATA = false; // Set to false to start fetching from Spring Boot API!
const BACKEND_BASE_URL = "http://localhost:8080";
```
This will automatically route all registration, login, student search, and profile updates to your Java server!
