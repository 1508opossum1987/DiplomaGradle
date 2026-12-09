package org.example.diplomagradle.service.user;

import org.example.diplomagradle.datamodel.entity.users.Role;
import org.example.diplomagradle.datamodel.entity.users.User;
import org.example.diplomagradle.datamodel.repository.UserRepository;
import org.example.diplomagradle.service.audit.AuditLogServiceInterface;
import org.example.diplomagradle.service.role.RoleServiceInterface;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

//сервис для работы с сущностью User
public class UserService implements UserServiceInterface {
    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final RoleServiceInterface roleServiceInterface;

    private final AuditLogServiceInterface auditLogService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       RoleServiceInterface roleServiceInterface,
                       AuditLogServiceInterface auditLogService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.roleServiceInterface = roleServiceInterface;
        this.auditLogService = auditLogService;
    }

    //получить всех пользователей
    @Override
    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            throw new EmptyUsersException();
        }
        return users;
    }

    //получить пользователя по никнейму
    @Override
    public User getUserByUsername(String username) {
        if (username == null || username.trim().isEmpty()) {
            throw new EmptyUserNameException();
        }

        Optional<User> user = userRepository.findUserByUsername(username);

        if (user.isEmpty()) {
            throw new InvalidUserNameException(username);
        }

        return user.get();
    }

    //добавить пользователя
    @Override
    public void addNewUser(UserValues values) {
        if (values == null) {
            throw new InvalidUserValuesException(null, "values of users are empty");
        }

        if (userRepository.findUserByUsername(values.username()).isPresent()) {
            throw new DuplicateUserNameException(values.username());
        }

        if (userRepository.findUserByEmail(values.email()).isPresent()) {
            throw new DuplicateEmailException(values.email());
        }

        User user = new User();

        user.setUsername(values.username());
        user.setPassword(passwordEncoder.encode(values.password()));
        user.setRole(values.role());
        user.setEnabled(values.enabled());
        user.setName(values.name());
        user.setEmail(values.email());

        User savedUser = userRepository.save(user);

        auditLogService.log("CREATE", "USER", savedUser.getId(),
                String.format("username=%s, role=%s, enabled=%s",
                        savedUser.getUsername(),
                        savedUser.getRole() != null ? savedUser.getRole().getName() : "null",
                        savedUser.getEnabled()));
    }

    //удалить юзера по юзернейму
    @Override
    public void deleteUserByUsername(String username) {
        User user = getUserByUsername(username);
        Long userId = user.getId();
        userRepository.delete(user);

        auditLogService.log("DELETE", "USER", userId,
                String.format("deleted user username=%s", username));
    }

    //забанить-разбанить юзера
    @Override
    public void changeEnabledUserByUsername(String username) {
        User user = getUserByUsername(username);

        Boolean oldEnabled = user.getEnabled();

        user.setEnabled(!user.getEnabled());
        userRepository.save(user);

        auditLogService.log("UPDATE", "USER", user.getId(),
                String.format("username=%s, enabled: %s → %s", username, oldEnabled, user.getEnabled()));
    }

    //изменить данные существующего юзера
    @Override
    public void changeUserByUsername(String username, UserValues values){
        if (values == null) {
            throw new InvalidUserValuesException(null, "values of users are empty");
        }

        User user = getUserByUsername(username);

        if (values.username() != null && !values.username().equals(username)) {
            if (userRepository.findUserByUsername(values.username()).isPresent()) {
                throw new DuplicateUserNameException(values.username());
            }
            user.setUsername(values.username());
        }

        if (!values.email().equals(user.getEmail())) {
            if (userRepository.findUserByEmail(values.email()).isPresent()) {
                throw new DuplicateEmailException(values.email());
            }
            user.setEmail(values.email());
        }

        user.setPassword(passwordEncoder.encode(values.password()));
        user.setEnabled(values.enabled());
        user.setRole(values.role());
        user.setName(values.name());
        user.setEmail(values.email());

        userRepository.save(user);

        auditLogService.log("UPDATE", "USER", user.getId(),
                String.format("username=%s, role=%s, enabled=%s, name=%s, email=%s",
                        user.getUsername(),
                        user.getRole() != null ? user.getRole().getName() : "null",
                        user.getEnabled(),
                        user.getName(),
                        user.getEmail()));
    }

    //регистрация нового пользователя
    @Override
    public void registerUser(RegisterUserValues values) {
        if (values == null) {
            throw new InvalidUserValuesException(null, "values of users are empty");
        }
        if (userRepository.findUserByUsername(values.username()).isPresent()) {
            throw new DuplicateUserNameException(values.username());
        }
        if (userRepository.findUserByEmail(values.email()).isPresent()) {
            throw new DuplicateEmailException(values.email());
        }

        Role userRole = roleServiceInterface.getRoleByName("USER");

        User user = new User();

        user.setUsername(values.username());
        user.setPassword(passwordEncoder.encode(values.password()));
        user.setEnabled(true);
        user.setName(values.name());
        user.setEmail(values.email());
        user.setRole(userRole);

        User savedUser = userRepository.save(user);

        auditLogService.log("REGISTER", "USER", savedUser.getId(),
                String.format("username=%s, role=USER, email=%s",
                        savedUser.getUsername(),
                        savedUser.getEmail()));
    }
}