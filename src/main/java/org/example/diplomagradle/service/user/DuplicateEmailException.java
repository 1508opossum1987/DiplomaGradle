package org.example.diplomagradle.service.user;

//отлов дубликатов почты
public class DuplicateEmailException extends RuntimeException {
    public DuplicateEmailException(String email) {
        super("User with email '" + email + "' already exists");
    }
}
