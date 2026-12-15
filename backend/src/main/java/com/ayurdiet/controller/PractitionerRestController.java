package com.ayurdiet.controller;

import com.ayurdiet.model.Appointment;
import com.ayurdiet.model.Practitioner;
import com.ayurdiet.model.User;
import com.ayurdiet.service.AppointmentService;
import com.ayurdiet.service.PractitionerService;
import com.ayurdiet.service.TokenService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/practitioners")
public class PractitionerRestController {

    private final PractitionerService practitionerService;
    private final AppointmentService appointmentService;
    private final TokenService tokenService;

    public PractitionerRestController(PractitionerService practitionerService,
                                      AppointmentService appointmentService,
                                      TokenService tokenService) {
        this.practitionerService = practitionerService;
        this.appointmentService = appointmentService;
        this.tokenService = tokenService;
    }

    @GetMapping
    public ResponseEntity<?> list(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (tokenService.resolveUser(authHeader).isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        return ResponseEntity.ok(practitionerService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> view(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        if (tokenService.resolveUser(authHeader).isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        Optional<Practitioner> p = practitionerService.findById(id);
        if (p.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Practitioner not found"));
        }
        return ResponseEntity.ok(p.get());
    }

    @PostMapping("/{id}/book")
    public ResponseEntity<?> bookAppointment(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        Optional<User> currentUser = tokenService.resolveUser(authHeader);
        if (currentUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        Optional<Practitioner> optPractitioner = practitionerService.findById(id);
        if (optPractitioner.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Practitioner not found"));
        }

        if (!"patient".equals(currentUser.get().getRole()) || !optPractitioner.get().isAvailable()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Booking is unavailable"));
        }
        String patientName = RequestFields.text(body, "patientName").trim();
        String patientEmail = RequestFields.text(body, "patientEmail").trim();
        String patientPhone = RequestFields.text(body, "patientPhone").trim();
        String appointmentDateTimeStr = RequestFields.text(body, "appointmentDateTime").trim();
        String notes = RequestFields.text(body, "notes");

        if (patientName.isEmpty() || patientEmail.isEmpty() || patientPhone.isEmpty() || appointmentDateTimeStr.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "All required booking fields must be provided"));
        }

        if (patientName.length() > 120 || patientPhone.length() > 30 || patientEmail.length() > 254
                || !patientEmail.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") || notes.length() > 1000) {
            return ResponseEntity.badRequest().body(Map.of("error", "Check patient details and notes"));
        }

        LocalDateTime dt;
        try {
            dt = LocalDateTime.parse(appointmentDateTimeStr);
        } catch (java.time.format.DateTimeParseException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid date/time format"));
        }
        if (!dt.isAfter(LocalDateTime.now(ZoneId.of("Asia/Kolkata")))) {
            return ResponseEntity.badRequest().body(Map.of("error", "Choose a future time in India (IST)"));
        }

        Appointment appt = new Appointment();
        appt.setPractitioner(optPractitioner.get());
        appt.setUser(currentUser.get());
        appt.setPatientName(patientName);
        appt.setPatientEmail(patientEmail);
        appt.setPatientPhone(patientPhone);
        appt.setAppointmentDateTime(dt);
        appt.setNotes(notes);

        Appointment saved = appointmentService.save(appt);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Appointment request submitted!",
                "appointment", saved
        ));
    }

    @GetMapping("/{id}/appointments")
    public ResponseEntity<?> practitionerAppointments(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {

        Optional<User> current = tokenService.resolveUser(authHeader);
        if (current.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }

        Optional<Practitioner> p = practitionerService.findById(id);
        if (p.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Practitioner not found"));
        }

        User user = current.get();
        List<Appointment> appointments;
        if ("doctor".equals(user.getRole())) {
            if (!user.getEmail().equalsIgnoreCase(p.get().getEmail())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Select your own practitioner profile"));
            }
            appointments = appointmentService.findByPractitionerId(id);
        } else {
            appointments = appointmentService.findForPatient(id, user.getId());
        }
        return ResponseEntity.ok(Map.of(
                "practitioner", p.get(),
                "appointments", appointments
        ));
    }
}
