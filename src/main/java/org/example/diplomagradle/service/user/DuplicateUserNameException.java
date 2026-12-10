package org.example.diplomagradle.service.user;

//отлов дубликатов имен пользователей
public class DuplicateUserNameException extends RuntimeException {
    public DuplicateUserNameException(String username) {
        super("User with this username: "+username+" is already exists");
    }
}
