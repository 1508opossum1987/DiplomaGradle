package org.example.diplomagradle.service.role;

//отлов пустых названий ролей
public class EmptyRoleNameException extends RuntimeException {
    public EmptyRoleNameException() {
        super ("The Role name is empty!");
    }
}
