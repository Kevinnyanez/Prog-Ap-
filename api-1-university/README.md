# API-1 University - Proyecto Spring Boot 3 Simple

Este es un proyecto académico de **Spring Boot 3** modular, simple y robusto diseñado para la gestión de cursos y estudiantes en una universidad, utilizando una relación de muchos a muchos (**ManyToMany**).

El proyecto está diseñado bajo un enfoque académico de una sola base de código Maven, fácil de entender, sin patrones complejos, sin microservicios, y listo para compilar y ejecutar de inmediato.

---

## 🛠️ Tecnologías Utilizadas

* **Java 17 / 21**
* **Maven** (Gestor de dependencias)
* **Spring Boot 3.2.5**
  * **Spring Web** (Creación de la API REST)
  * **Spring Data JPA** (Persistencia y queries)
  * **Spring Security** (Autenticación y autorización)
  * **Validation** (Validación de DTOs en requests)
* **JWT (JSON Web Token)** (Seguridad stateless)
* **Lombok** (Reducción de código repetitivo)
* **H2 Database** (Base de datos en memoria)
* **JUnit 5 y Mockito** (Pruebas unitarias y de integración)

---

## 📂 Estructura del Proyecto

El proyecto sigue una estructura simple, limpia y organizada:

```text
src/main/java/com/example/demo
├── config          # Configuración e inicialización (DatabaseSeeder)
├── controller      # Controladores REST y Manejador Global de Excepciones
├── dto             # Objetos de Transferencia de Datos (Request/Response)
├── entity          # Entidades JPA (User, Course, Student)
├── mapper          # Mapeadores manuales (Entidad <-> DTO)
├── repository      # Repositorios JPA (UserRepository, CourseRepository, StudentRepository)
├── security        # Componentes de seguridad JWT (Filtro, Service, Config)
└── service         # Lógica de negocio (AuthService, CourseService, StudentService)
```

---

## 🚀 Cómo Ejecutar el Proyecto

Puedes compilar y ejecutar el proyecto utilizando Maven. Si no tienes Maven instalado de forma global en tu equipo, puedes utilizar la versión portable que está en la carpeta raíz del proyecto.

### 1. Ejecutar las Pruebas Unitarias e Integración
```bash
# Si tienes Maven instalado
mvn clean test

# Usando la versión portable en Windows (PowerShell)
.\apache-maven-3.9.6\bin\mvn.cmd clean test
```

### 2. Levantar la Aplicación
```bash
# Si tienes Maven instalado
mvn spring-boot:run

# Usando la versión portable en Windows (PowerShell)
.\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run
```

La aplicación se levantará en el puerto **8080** y el contexto raíz de la API será `/api-1`.

---

## 💾 Consola de Base de Datos H2

La base de datos **H2** está configurada para funcionar en memoria y es eliminada al detener la aplicación (`ddl-auto=create-drop`). Puedes acceder a la consola web de H2 para inspeccionar las tablas:

* **URL:** [http://localhost:8080/h2-console](http://localhost:8080/h2-console)
* **JDBC URL:** `jdbc:h2:mem:universitydb`
* **User Name:** `sa`
* **Password:** `password`

*(Nota: Asegúrate de hacer clic en "Connect" sin modificar los parámetros).*

---

## 🔑 Datos Autogenerados (Seed Data)

Al iniciar el proyecto, la clase `DatabaseSeeder` (`CommandLineRunner`) poblará automáticamente la base de datos con los siguientes registros de prueba para que puedas empezar a probar de inmediato:

### Usuarios
1. **Administrador:**
   * **Username:** `admin`
   * **Password:** `admin123`
   * **Rol:** `ROLE_ADMIN`
2. **Usuario Regular:**
   * **Username:** `user`
   * **Password:** `user123`
   * **Rol:** `ROLE_USER`

### Cursos iniciales
* **Math 101** (5 créditos)
* **Introduction to Java** (4 créditos)
* **Database Systems** (6 créditos)

### Estudiantes iniciales con Matrículas
* **John Doe** (`john.doe@example.com`) matriculado en: *Math 101* y *Database Systems*.
* **Jane Smith** (`jane.smith@example.com`) matriculada en: *Introduction to Java* y *Database Systems*.
* **Alex Johnson** (`alex.j@example.com`) matriculado en: *Math 101* y *Introduction to Java*.

---

## 📡 Ejemplos de Endpoints de la API

> [!IMPORTANT]
> A excepción de los endpoints de autenticación (`/api-1/auth/**`) y la consola H2 (`/h2-console/**`), todos los endpoints requieren enviar el JWT Token en las cabeceras HTTP de la siguiente forma:
>
> `Authorization: Bearer <tu_jwt_token>`

### 1. Autenticación (`Auth`)

#### **Registro de nuevo usuario**
* **Endpoint:** `POST /api-1/auth/register`
* **Payload:**
  ```json
  {
    "username": "kevin",
    "password": "mi_clave_segura",
    "role": "ROLE_ADMIN"
  }
  ```
* **Respuesta (200 OK):** Devuelve el token JWT y los datos del usuario creado.

#### **Login**
* **Endpoint:** `POST /api-1/auth/login`
* **Payload:**
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
* **Respuesta (200 OK):**
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9.ey...",
    "username": "admin",
    "role": "ROLE_ADMIN"
  }
  ```

---

### 2. Cursos (`Course`) - CRUD Completo

#### **Obtener todos los cursos**
* **Endpoint:** `GET /api-1/courses`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (200 OK):** Un listado JSON con los cursos existentes.

#### **Obtener un curso por ID**
* **Endpoint:** `GET /api-1/courses/1`
* **Cabecera:** `Authorization: Bearer <TOKEN>`

#### **Filtrar cursos por créditos mínimos (Query Personalizada)**
* **Endpoint:** `GET /api-1/courses/credits?min=5`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (200 OK):** Lista todos los cursos que tienen 5 créditos o más.

#### **Crear un nuevo curso**
* **Endpoint:** `POST /api-1/courses`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Payload:**
  ```json
  {
    "name": "Estructuras de Datos",
    "description": "Pilas, colas, listas, árboles y grafos.",
    "credits": 6
  }
  ```
* **Respuesta (21 Created):** Retorna el curso con el ID asignado por la base de datos.

#### **Actualizar un curso**
* **Endpoint:** `PUT /api-1/courses/1`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Payload:**
  ```json
  {
    "name": "Álgebra y Geometría Analítica",
    "description": "Vectores, matrices, espacios vectoriales y geometría.",
    "credits": 5
  }
  ```

#### **Eliminar un curso**
* **Endpoint:** `DELETE /api-1/courses/1`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (204 No Content):** Elimina el curso y desvincula las referencias de matrículas previas de manera limpia y sin errores de integridad.

---

### 3. Estudiantes (`Student`) - CRUD Completo y Relaciones ManyToMany

#### **Obtener todos los estudiantes**
* **Endpoint:** `GET /api-1/students`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (200 OK):** Listado JSON que incluye a los estudiantes con su lista de cursos matriculados en formato DTO (previniendo recursion o ciclos infinitos).

#### **Obtener un estudiante por ID**
* **Endpoint:** `GET /api-1/students/1`
* **Cabecera:** `Authorization: Bearer <TOKEN>`

#### **Obtener estudiantes matriculados en un curso específico (Query Personalizada con JOIN)**
* **Endpoint:** `GET /api-1/students/course/1`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (200 OK):** Devuelve la lista de estudiantes inscritos en el curso con ID `1`.

#### **Crear un estudiante**
* **Endpoint:** `POST /api-1/students`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Payload:**
  ```json
  {
    "firstName": "Julian",
    "lastName": "Alvarez",
    "email": "julian@example.com"
  }
  ```

#### **Actualizar un estudiante**
* **Endpoint:** `PUT /api-1/students/1`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Payload:**
  ```json
  {
    "firstName": "John",
    "lastName": "Doe Modified",
    "email": "john.modified@example.com"
  }
  ```

#### **Matricular un estudiante en un curso (ManyToMany)**
* **Endpoint:** `POST /api-1/students/1/enroll/2`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (200 OK):** Vincula al estudiante `1` con el curso `2` y devuelve el DTO del estudiante actualizado con el nuevo curso incluido.

#### **Desmatricular un estudiante de un curso (ManyToMany)**
* **Endpoint:** `DELETE /api-1/students/1/unenroll/2`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (200 OK):** Remueve la matrícula entre el estudiante `1` y el curso `2`.

#### **Eliminar un estudiante**
* **Endpoint:** `DELETE /api-1/students/1`
* **Cabecera:** `Authorization: Bearer <TOKEN>`
* **Respuesta (204 No Content):** Elimina el estudiante y sus relaciones en la tabla pivot de matrículas (`student_course`) de manera segura.

---

## 🧪 Pruebas Unitarias de Ejemplo Incluidas

El proyecto incluye 4 pruebas automatizadas que demuestran las buenas prácticas de desarrollo en Spring Boot:

1. **`CourseServiceTest`** (JUnit 5 & Mockito puro - ejecución ultra rápida):
   * `getCourseById_WhenCourseExists_ShouldReturnCourseResponse`: Prueba que verifica el retorno correcto del DTO cuando el curso existe.
   * `getCourseById_WhenCourseDoesNotExist_ShouldThrowRuntimeException`: Prueba que verifica el lanzamiento controlado de la excepción al buscar un curso inexistente.
2. **`CourseControllerTest`** (Spring WebMvcTest con MockMvc):
   * `getAllCourses_WhenAuthenticated_ShouldReturnList`: Simula un request seguro enviando credenciales mockeadas mediante `@WithMockUser` y certifica la respuesta HTTP 200 OK con el listado JSON esperado.
   * `createCourse_WhenAuthenticatedAdmin_ShouldReturnCreated`: Verifica la creación exitosa enviando un payload DTO en formato JSON por parte de un usuario con rol de Administrador.
