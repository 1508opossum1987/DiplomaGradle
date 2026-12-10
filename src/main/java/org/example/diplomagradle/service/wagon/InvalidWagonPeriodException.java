package org.example.diplomagradle.service.wagon;

//неверный период
public class InvalidWagonPeriodException extends RuntimeException {
    public InvalidWagonPeriodException(String message) {
        super(message);
    }
}
