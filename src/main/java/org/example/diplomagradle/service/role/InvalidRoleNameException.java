package org.example.diplomagradle.service.role;

//неверное название роли
public class InvalidRoleNameException extends RuntimeException {
    public InvalidRoleNameException(String name) {
        super ("This name: "+name+" isn't correct!");
    }
}
