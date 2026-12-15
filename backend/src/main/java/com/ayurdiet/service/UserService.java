package com.ayurdiet.service;

import com.ayurdiet.model.User;
import com.ayurdiet.repository.AppointmentRepository;
import com.ayurdiet.repository.DietPlanRepository;
import com.ayurdiet.repository.UserRepository;
import com.ayurdiet.util.FileUploadUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DietPlanRepository dietPlanRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    public User registerUser(User user) {
        user.setPassword(passwords.encode(user.getPassword()));
        return userRepository.save(user);
    }

    public Optional<User> loginUser(String email, String password) {
        Optional<User> user = userRepository.findByEmail(email);
        if (user.isPresent() && passwords.matches(password, user.get().getPassword())) {
            return user;
        }
        return Optional.empty();
    }

    public User updateUser(User user) {
        return userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        dietPlanRepository.deleteByUserId(id);
        appointmentRepository.deleteByUserId(id);
        userRepository.deleteById(id);
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    public String saveImage(MultipartFile imageFile) throws IOException {
        String fileName = UUID.randomUUID() + FileUploadUtil.imageExtension(imageFile);
        FileUploadUtil.saveFile(uploadDir, fileName, imageFile);
        return fileName;
    }

    public void deleteImage(String imagePath) {
        if (imagePath == null || imagePath.isBlank()) return;
        try {
            FileUploadUtil.deleteFile(uploadDir + "/" + imagePath);
        } catch (IOException e) {
            org.slf4j.LoggerFactory.getLogger(UserService.class).warn("Could not remove old profile photo");
        }
    }
}
