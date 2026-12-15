package com.ayurdiet.service.impl;

import com.ayurdiet.model.Practitioner;
import com.ayurdiet.repository.PractitionerRepository;
import com.ayurdiet.service.PractitionerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class PractitionerServiceImpl implements PractitionerService {

    private final PractitionerRepository repo;

    public PractitionerServiceImpl(PractitionerRepository repo) {
        this.repo = repo;
    }

    @Override
    public List<Practitioner> findAll() {
        return repo.findAll();
    }

    @Override
    public Optional<Practitioner> findById(Long id) {
        return repo.findById(id);
    }

    @Override
    public Practitioner save(Practitioner p) {
        return repo.save(p);
    }

    @Override
    @Transactional
    public void initializePractitioners() {
        if (repo.count() == 0) {
            Practitioner p1 = new Practitioner();
            p1.setName("Dr. Meera Sharma");
            p1.setEmail("meera.sharma@ayurdiet.com");
            p1.setQualifications("BAMS, MD (Ayurveda)");
            p1.setExperience("10 years");
            p1.setSpecialization("Panchakarma & Digestive Health");
            p1.setConsultationFee(new BigDecimal("500.00"));
            p1.setBio("Specializes in Dosha-based nutrition, gut restoration, and chronic lifestyle disorders through classical Ayurveda.");
            p1.setAvailable(true);
            repo.save(p1);

            Practitioner p2 = new Practitioner();
            p2.setName("Dr. Arjun Nair");
            p2.setEmail("arjun.nair@ayurdiet.com");
            p2.setQualifications("BAMS, MSc Clinical Nutrition");
            p2.setExperience("8 years");
            p2.setSpecialization("Metabolic & Weight Management");
            p2.setConsultationFee(new BigDecimal("600.00"));
            p2.setBio("Combines modern clinical nutrition with Ayurvedic Prakriti analysis for sustainable weight and energy balance.");
            p2.setAvailable(true);
            repo.save(p2);

            Practitioner p3 = new Practitioner();
            p3.setName("Dr. Kavita Deshmukh");
            p3.setEmail("kavita.deshmukh@ayurdiet.com");
            p3.setQualifications("BAMS, PhD (Dravyaguna)");
            p3.setExperience("12 years");
            p3.setSpecialization("Herbal Formulations & Stress Relief");
            p3.setConsultationFee(new BigDecimal("700.00"));
            p3.setBio("Expert in medicinal foods, seasonal routines (Ritucharya), and holistic stress & sleep management.");
            p3.setAvailable(true);
            repo.save(p3);
        }
    }
}
