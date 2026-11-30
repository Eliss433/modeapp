package com.example.backend.user;
import org.springframework.stereotype.Service;

import com.example.backend.user.dto.UserResponse;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserResponse> getAllUsers() {
    return userRepository.findAll().stream()
        .map(user -> new UserResponse(
            user.getId(),
            user.getUsername(),
            user.getMail()
        ))
        .toList();
}

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("User not found"));
    }

    public User saveUser(User user) {
        return userRepository.save(user);
    }
}


