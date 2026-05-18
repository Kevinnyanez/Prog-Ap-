package com.example.library.config;

import com.example.library.entity.Author;
import com.example.library.entity.Book;
import com.example.library.repository.AuthorRepository;
import com.example.library.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final AuthorRepository authorRepository;
    private final BookRepository bookRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (authorRepository.count() == 0 && bookRepository.count() == 0) {
            // Seed Gabriel García Márquez
            Author gabo = Author.builder()
                    .name("Gabriel Garcia Marquez")
                    .nationality("Colombian")
                    .build();

            // Seed J.K. Rowling
            Author rowling = Author.builder()
                    .name("J.K. Rowling")
                    .nationality("British")
                    .build();

            authorRepository.save(gabo);
            authorRepository.save(rowling);

            // Seed Books
            Book book1 = Book.builder()
                    .title("Cien anos de soledad")
                    .isbn("978-0307474728")
                    .publishedYear(1967)
                    .author(gabo)
                    .build();

            Book book2 = Book.builder()
                    .title("El amor en los tiempos del colera")
                    .isbn("978-0307389732")
                    .publishedYear(1985)
                    .author(gabo)
                    .build();

            Book book3 = Book.builder()
                    .title("Harry Potter y la piedra filosofal")
                    .isbn("978-8478884452")
                    .publishedYear(1997)
                    .author(rowling)
                    .build();

            bookRepository.save(book1);
            bookRepository.save(book2);
            bookRepository.save(book3);

            System.out.println(">>> api-2-library: Database Seeded: 2 Authors and 3 Books created.");
        }
    }
}
