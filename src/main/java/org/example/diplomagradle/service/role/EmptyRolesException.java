package org.example.diplomagradle.service.role;

//отлов пустых ролей
public class EmptyRolesException extends RuntimeException {
    public EmptyRolesException() {
      super("It is no found roles!");
    }
}
