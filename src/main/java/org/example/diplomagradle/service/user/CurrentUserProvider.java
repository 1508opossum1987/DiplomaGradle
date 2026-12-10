package org.example.diplomagradle.service.user;

import org.example.diplomagradle.datamodel.entity.users.User;
import org.example.diplomagradle.service.user.detail.AppUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

//обработка текущего пользователя
public class CurrentUserProvider {
    //получить имя текущего пользователя
    public String getCurrentUserName() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return "system";
        }
        Object principal = auth.getPrincipal();
        if (principal instanceof AppUserDetails details) {
            return details.getUser().getName();
        }
        return "system";
    }

    //получить текущего юзера
    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return null;
        }
        Object principal = auth.getPrincipal();
        if (principal instanceof AppUserDetails details) {
            return details.getUser();
        }
        return null;
    }
}

