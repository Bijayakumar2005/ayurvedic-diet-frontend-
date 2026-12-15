package com.ayurdiet;

import com.ayurdiet.service.FoodService;
import com.ayurdiet.service.PractitionerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class AyurDietApplication implements CommandLineRunner {

    @Autowired
    private FoodService foodService;

    @Autowired
    private PractitionerService practitionerService;

    public static void main(String[] args) {
        SpringApplication.run(AyurDietApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        foodService.initializeFoodData();
        practitionerService.initializePractitioners();
    }
}
