# API-2 Library - Proyecto Spring Boot 3 Simple

Este es un proyecto académico de **Spring Boot 3** modular y simple diseñado para la gestión de autores y libros en una biblioteca, utilizando una relación de muchos a uno (**ManyToOne**).

El proyecto no tiene implementado Spring Security ni tokens JWT, lo cual permite un consumo libre, ágil y de acceso directo para fines didácticos.

---

## 🛠️ Tecnologías Utilizadas

* **Java 17 / 21**
* **Maven** (Gestor de dependencias)
* **Spring Boot 3.2.5**
  * **Spring Web** (Creación de la API REST)
  * **Spring Data JPA** (Persistencia y queries)
  * **Validation** (Validación de DTOs en requests)
* **Lombok** (Reducción de código repetitivo)
* **H2 Database** (Base de datos en memoria)

---

## 📂 Estructura del Proyecto

El proyecto sigue una estructura simple, limpia y organizada idéntica a la de la API principal:

```text
src/main/java/com/example/library
├── config          # Configuración e inicialización (DatabaseSeeder)
├── controller      # Controladores REST y Manejador Global de Excepciones
├── dto             # Objetos de Transferencia de Datos (Request/Response)
├── entity          # Entidades JPA (Author, Book)
├── mapper          # Mapeadores manuales (Entidad <-> DTO)
├── repository      # Repositorios JPA (AuthorRepository, BookRepository)
└── service         # Lógica de negocio (AuthorService, BookService)
```

---

## 🚀 Cómo Ejecutar el Proyecto

### 1. Ejecutar las Pruebas de Arranque de Contexto
```bash
# Ingresar al directorio del proyecto
cd api-2-library

# Ejecutar tests usando el Maven portable de la raíz
..\apache-maven-3.9.6\bin\mvn.cmd clean test
```

### 2. Levantar la Aplicación
```bash
# Iniciar la aplicación
..\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run
```

La aplicación se levantará en el puerto **8082** y el contexto raíz de la API será `/api-2`.

---

## 💾 Consola de Base de Datos H2

La base de datos **H2** está configurada para funcionar en memoria y es eliminada al detener la aplicación (`ddl-auto=create-drop`). Puedes acceder a la consola web de H2 para inspeccionar las tablas:

* **URL:** [http://localhost:8082/h2-console](http://localhost:8082/h2-console)
* **JDBC URL:** `jdbc:h2:mem:librarydb`
* **User Name:** `sa`
* **Password:** `password`

*(Nota: Asegúrate de hacer clic en "Connect" sin modificar los parámetros).*

---

## 📚 Datos Autogenerados (Seed Data)

Al iniciar el proyecto, la clase `DatabaseSeeder` (`CommandLineRunner`) poblará automáticamente la base de datos con los siguientes registros de prueba para que puedas empezar a probar de inmediato:

### Autores iniciales
1. **Gabriel Garcia Marquez** (Colombian)
2. **J.K. Rowling** (British)

### Libros iniciales con Relaciones
* **Cien anos de soledad** (1967, ISBN: `978-0307474728`), escrito por *Gabriel Garcia Marquez*.
* **El amor en los tiempos del colera** (1985, ISBN: `978-0307389732`), escrito por *Gabriel Garcia Marquez*.
* **Harry Potter y la piedra filosofal** (1997, ISBN: `978-8478884452`), escrito por *J.K. Rowling*.

---

## 📡 Ejemplos de Endpoints de la API

> [!NOTE]
> Todos los endpoints de esta API están totalmente abiertos al público y no requieren ningún tipo de autenticación o cabecera `Authorization`.

### 1. Autores (`Author`) - CRUD Completo

#### **Obtener todos los autores**
* **Endpoint:** `GET /api-2/authors`
* **Respuesta (200 OK):** Un listado JSON con los autores existentes.

#### **Obtener un autor por ID**
* **Endpoint:** `GET /api-2/authors/{id}`

#### **Crear un nuevo autor**
* **Endpoint:** `POST /api-2/authors`
* **Payload:**
  ```json
  {
    "name": "Julio Cortazar",
    "nationality": "Argentinian"
  }
  ```
* **Respuesta (201 Created):** Retorna el autor creado con su ID asignado.

#### **Actualizar un autor**
* **Endpoint:** `PUT /api-2/authors/{id}`
* **Payload:**
  ```json
  {
    "name": "Julio Cortazar Modificado",
    "nationality": "Argentino"
  }
  ```

#### **Eliminar un autor**
* **Endpoint:** `DELETE /api-2/authors/{id}`
* **Respuesta (204 No Content):** Elimina el autor y todos sus libros asociados en cascada de manera limpia.

---

### 2. Libros (`Book`) - CRUD Completo

#### **Obtener todos los libros**
* **Endpoint:** `GET /api-2/books`
* **Respuesta (200 OK):** Listado JSON que incluye a los libros con su respectiva información del Autor aplanada (`authorId` y `authorName`).

#### **Obtener un libro por ID**
* **Endpoint:** `GET /api-2/books/{id}`

#### **Filtrar libros por año de publicación (Query Personalizada)**
* **Endpoint:** `GET /api-2/books/year?value=1967`
* **Respuesta (200 OK):** Devuelve la lista de libros publicados en el año `1967`.

#### **Crear un libro**
* **Endpoint:** `POST /api-2/books`
* **Payload:**
  ```json
  {
    "title": "Rayuela",
    "isbn": "978-8420471839",
    "publishedYear": 1963,
    "authorId": 1
  }
  ```

#### **Actualizar un libro**
* **Endpoint:** `PUT /api-2/books/{id}`
* **Payload:**
  ```json
  {
    "title": "Rayuela Edicion Especial",
    "isbn": "978-8420471839",
    "publishedYear": 1963,
    "authorId": 1
  }
  ```

#### **Eliminar un libro**
* **Endpoint:** `DELETE /api-2/books/{id}`
* **Respuesta (204 No Content):** Elimina el libro de forma segura.
