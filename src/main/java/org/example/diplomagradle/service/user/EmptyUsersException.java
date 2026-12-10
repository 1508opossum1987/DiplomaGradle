package org.example.diplomagradle.service.user;

//отлов ошибки отсутствия юзеров
public class EmptyUsersException extends RuntimeException {
    public EmptyUsersException() {
        super("It is no found users!");
    }
}
