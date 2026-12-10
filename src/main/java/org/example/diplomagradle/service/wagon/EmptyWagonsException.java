package org.example.diplomagradle.service.wagon;

//нет вагонов
public class EmptyWagonsException extends RuntimeException {
    public EmptyWagonsException() {
        super("Empty list of wagons");
    }
}
