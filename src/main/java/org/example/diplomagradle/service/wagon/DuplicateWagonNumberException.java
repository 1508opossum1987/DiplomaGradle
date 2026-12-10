package org.example.diplomagradle.service.wagon;

//отлов дубликатов номеров вагонов
public class DuplicateWagonNumberException extends RuntimeException {
    public DuplicateWagonNumberException(Long wagonNumber) {
        super("This wagonNumber: "+wagonNumber+" is already exists");
    }
}
