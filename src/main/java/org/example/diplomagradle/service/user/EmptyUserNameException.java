package org.example.diplomagradle.service.user;

//отлов пустых имен пользователей
public class EmptyUserNameException extends RuntimeException {
    public EmptyUserNameException() {
        super("The username is empty!");
    }
}
