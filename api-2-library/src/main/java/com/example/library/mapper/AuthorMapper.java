package com.example.library.mapper;

import com.example.library.dto.AuthorRequest;
import com.example.library.dto.AuthorResponse;
import com.example.library.entity.Author;
import org.springframework.stereotype.Component;

@Component
public class AuthorMapper {

    public Author toEntity(AuthorRequest request) {
        if (request == null) {
            return null;
        }
        return Author.builder()
                .name(request.getName())
                .nationality(request.getNationality())
                .build();
    }

    public AuthorResponse toResponse(Author author) {
        if (author == null) {
            return null;
        }
        return AuthorResponse.builder()
                .id(author.getId())
                .name(author.getName())
                .nationality(author.getNationality())
                .build();
    }

    public void updateEntity(AuthorRequest request, Author author) {
        if (request == null || author == null) {
            return;
        }
        author.setName(request.getName());
        author.setNationality(request.getNationality());
    }
}
