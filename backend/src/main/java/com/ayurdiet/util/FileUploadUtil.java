package com.ayurdiet.util;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;

public class FileUploadUtil {
    
    public static void saveFile(String uploadDir, String fileName, MultipartFile multipartFile) throws IOException {
        Path uploadPath = Paths.get(uploadDir);
        
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }
        
        try (InputStream inputStream = multipartFile.getInputStream()) {
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(inputStream, filePath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ioe) {
            throw new IOException("Could not save file: " + fileName, ioe);
        }
    }
    
    public static void deleteFile(String filePath) throws IOException {
        Path path = Paths.get(filePath);
        if (Files.exists(path)) {
            Files.delete(path);
        }
    }
    
    public static String imageExtension(MultipartFile image) throws IOException {
        try (InputStream stream = image.getInputStream()) {
            byte[] header = stream.readNBytes(8);
            if (Arrays.equals(header, new byte[]{(byte) 137, 80, 78, 71, 13, 10, 26, 10})) {
                return ".png";
            }
            if (header.length == 8 && header[0] == -1 && header[1] == -40 && header[2] == -1) {
                return ".jpg";
            }
            throw new IllegalArgumentException("Choose a PNG or JPEG photo.");
        }
    }
}
