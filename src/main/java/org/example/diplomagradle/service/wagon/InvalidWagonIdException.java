package org.example.diplomagradle.service.wagon;

//неверный Id вагона
public class InvalidWagonIdException extends RuntimeException {
    public InvalidWagonIdException(Long wagonId) {
        super("This wagonId: "+wagonId+" isn't valid");
    }
}
