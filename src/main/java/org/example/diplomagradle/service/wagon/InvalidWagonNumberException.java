package org.example.diplomagradle.service.wagon;

//неверный номер вагона
public class InvalidWagonNumberException extends RuntimeException  {
    public InvalidWagonNumberException(Long wagonNumber) {
        super("Bad number: "+wagonNumber);
    }
}
